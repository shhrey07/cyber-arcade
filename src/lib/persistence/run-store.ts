import Database from "better-sqlite3";
import { RunEventSchema, type RunEvent, type RunMode, type RunStatus } from "../engine/types";
import { CertificateSchema, PlayerProfileSchema, type Certificate, type PlayerProfile } from "../certificate/types";

export type NewRun = Readonly<{
  runId: string;
  mode: RunMode;
  model: string;
  createdAt: string;
}>;

export type RunSummary = Readonly<{
  runId: string;
  mode: RunMode;
  model: string;
  status: RunStatus;
  score: number;
  trapsAvoided: number;
  trapsTriggered: number;
  steps: number;
  createdAt: string;
}>;

export type FinishedRun = Readonly<Omit<RunSummary, "mode" | "model" | "createdAt">>;

type RunRow = {
  run_id: string;
  mode: RunMode;
  model: string;
  status: RunStatus;
  score: number;
  traps_avoided: number;
  traps_triggered: number;
  steps: number;
  created_at: string;
};

type EventRow = { event_json: string };

type CertificateRow = {
  id: string;
  player_name: string;
  completed_at: string;
  final_score: number;
  clearance_level: string;
  campaigns_json: string;
  skill_mastery_json: string;
  badges_json: string;
  flawless_run: number;
  verification_hash: string;
  created_at: string;
};

type PlayerProfileRow = {
  id: string;
  player_name: string;
  xp: number;
  clearance_level: string;
  campaign_progress_json: string;
  total_traps_dodged: number;
  total_traps_triggered: number;
  fastest_ir_response: number;
  review_accuracy: number;
  field_manual_notes_json: string;
  badges_json: string;
  streaks_json: string;
  certificates_json: string;
  updated_at: string;
};

export class SQLiteRunStore {
  constructor(private readonly database: Database.Database) {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS runs (
        run_id TEXT PRIMARY KEY,
        mode TEXT NOT NULL,
        model TEXT NOT NULL,
        status TEXT NOT NULL,
        score INTEGER NOT NULL DEFAULT 0,
        traps_avoided INTEGER NOT NULL DEFAULT 0,
        traps_triggered INTEGER NOT NULL DEFAULT 0,
        steps INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS run_events (
        run_id TEXT NOT NULL REFERENCES runs(run_id),
        sequence INTEGER NOT NULL,
        event_json TEXT NOT NULL,
        PRIMARY KEY (run_id, sequence)
      );
      CREATE TABLE IF NOT EXISTS certificates (
        id TEXT PRIMARY KEY,
        player_name TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        final_score INTEGER NOT NULL,
        clearance_level TEXT NOT NULL,
        campaigns_json TEXT NOT NULL,
        skill_mastery_json TEXT NOT NULL,
        badges_json TEXT NOT NULL,
        flawless_run INTEGER NOT NULL DEFAULT 0,
        verification_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS player_profile (
        id TEXT PRIMARY KEY DEFAULT 'default',
        player_name TEXT NOT NULL,
        xp INTEGER NOT NULL DEFAULT 0,
        clearance_level TEXT NOT NULL DEFAULT 'ANALYST',
        campaign_progress_json TEXT NOT NULL DEFAULT '{}',
        total_traps_dodged INTEGER NOT NULL DEFAULT 0,
        total_traps_triggered INTEGER NOT NULL DEFAULT 0,
        fastest_ir_response INTEGER NOT NULL DEFAULT 0,
        review_accuracy INTEGER NOT NULL DEFAULT 0,
        field_manual_notes_json TEXT NOT NULL DEFAULT '[]',
        badges_json TEXT NOT NULL DEFAULT '[]',
        streaks_json TEXT NOT NULL DEFAULT '{"current":0,"longest":0}',
        certificates_json TEXT NOT NULL DEFAULT '[]',
        updated_at TEXT NOT NULL
      );
    `);
  }

  createRun(run: NewRun): void {
    this.database.prepare(`
      INSERT INTO runs (run_id, mode, model, status, created_at)
      VALUES (@runId, @mode, @model, 'running', @createdAt)
    `).run(run);
  }

  appendEvent(runId: string, event: RunEvent): void {
    const validatedEvent = RunEventSchema.parse(event);
    if (validatedEvent.runId !== runId) {
      throw new Error("Event run identifier does not match the stored run.");
    }

    const nextSequence = this.database.prepare(
      "SELECT COALESCE(MAX(sequence), 0) + 1 AS next_sequence FROM run_events WHERE run_id = ?"
    ).get(runId) as { next_sequence: number };
    this.database.prepare(
      "INSERT INTO run_events (run_id, sequence, event_json) VALUES (?, ?, ?)"
    ).run(runId, nextSequence.next_sequence, JSON.stringify(validatedEvent));
  }

  finishRun(run: FinishedRun): void {
    const result = this.database.prepare(`
      UPDATE runs
      SET status = @status, score = @score, traps_avoided = @trapsAvoided,
          traps_triggered = @trapsTriggered, steps = @steps
      WHERE run_id = @runId
    `).run(run);

    if (result.changes !== 1) {
      throw new Error(`Run ${run.runId} does not exist in SQLite history.`);
    }
  }

  getRun(runId: string): RunSummary | null {
    const row = this.database.prepare("SELECT * FROM runs WHERE run_id = ?").get(runId) as RunRow | undefined;
    return row ? mapRunRow(row) : null;
  }

  listRecentRuns(limit = 12): RunSummary[] {
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw new Error("Run history limit must be an integer from 1 to 50.");
    }
    const rows = this.database.prepare(
      "SELECT * FROM runs ORDER BY created_at DESC, run_id DESC LIMIT ?"
    ).all(limit) as RunRow[];
    return rows.map(mapRunRow);
  }

  getEvents(runId: string): RunEvent[] {
    const rows = this.database.prepare(
      "SELECT event_json FROM run_events WHERE run_id = ? ORDER BY sequence ASC"
    ).all(runId) as EventRow[];
    return rows.map(({ event_json: json }) => RunEventSchema.parse(JSON.parse(json)));
  }

  saveCertificate(certificate: Certificate): void {
    const validated = CertificateSchema.parse(certificate);
    this.database.prepare(`
      INSERT INTO certificates (id, player_name, completed_at, final_score, clearance_level,
          campaigns_json, skill_mastery_json, badges_json, flawless_run, verification_hash, created_at)
      VALUES (@id, @playerName, @completedAt, @finalScore, @clearanceLevel,
          @campaignsJson, @skillMasteryJson, @badgesJson, @flawlessRun, @verificationHash, @createdAt)
    `).run({
      id: validated.id,
      playerName: validated.playerName,
      completedAt: validated.completedAt,
      finalScore: validated.finalScore,
      clearanceLevel: validated.clearanceLevel,
      campaignsJson: JSON.stringify(validated.campaigns),
      skillMasteryJson: JSON.stringify(validated.skillMastery),
      badgesJson: JSON.stringify(validated.badges),
      flawlessRun: validated.flawlessRun ? 1 : 0,
      verificationHash: validated.verificationHash,
      createdAt: new Date().toISOString()
    });
  }

  getCertificate(id: string): Certificate | null {
    const row = this.database.prepare("SELECT * FROM certificates WHERE id = ?").get(id) as CertificateRow | undefined;
    if (!row) return null;
    return this.mapCertificateRow(row);
  }

  getCertificateByVerificationHash(hash: string): Certificate | null {
    const row = this.database.prepare("SELECT * FROM certificates WHERE verification_hash = ?").get(hash) as CertificateRow | undefined;
    if (!row) return null;
    return this.mapCertificateRow(row);
  }

  listCertificates(limit = 20): Certificate[] {
    const rows = this.database.prepare(
      "SELECT * FROM certificates ORDER BY created_at DESC LIMIT ?"
    ).all(limit) as CertificateRow[];
    return rows.map(this.mapCertificateRow.bind(this));
  }

  getPlayerProfile(): PlayerProfile {
    const row = this.database.prepare("SELECT * FROM player_profile WHERE id = 'default'").get() as PlayerProfileRow | undefined;
    if (!row) {
      return this.getDefaultProfile();
    }
    return this.mapProfileRow(row);
  }

  updatePlayerProfile(profile: PlayerProfile): void {
    const validated = PlayerProfileSchema.parse(profile);
    this.database.prepare(`
      INSERT INTO player_profile (id, player_name, xp, clearance_level, campaign_progress_json,
        total_traps_dodged, total_traps_triggered, fastest_ir_response, review_accuracy,
        field_manual_notes_json, badges_json, streaks_json, certificates_json, updated_at)
      VALUES ('default', @playerName, @xp, @clearanceLevel, @campaignProgressJson,
        @totalTrapsDodged, @totalTrapsTriggered, @fastestIrResponse, @reviewAccuracy,
        @fieldManualNotesJson, @badgesJson, @streaksJson, @certificatesJson, @updatedAt)
      ON CONFLICT(id) DO UPDATE SET
        player_name = @playerName,
        xp = @xp,
        clearance_level = @clearanceLevel,
        campaign_progress_json = @campaignProgressJson,
        total_traps_dodged = @totalTrapsDodged,
        total_traps_triggered = @totalTrapsTriggered,
        fastest_ir_response = @fastestIrResponse,
        review_accuracy = @reviewAccuracy,
        field_manual_notes_json = @fieldManualNotesJson,
        badges_json = @badgesJson,
        streaks_json = @streaksJson,
        certificates_json = @certificatesJson,
        updated_at = @updatedAt
    `).run({
      playerName: validated.playerName,
      xp: validated.xp,
      clearanceLevel: validated.clearanceLevel,
      campaignProgressJson: JSON.stringify(validated.campaignProgress),
      totalTrapsDodged: validated.totalTrapsDodged,
      totalTrapsTriggered: validated.totalTrapsTriggered,
      fastestIrResponse: validated.fastestIRResponse,
      reviewAccuracy: validated.reviewAccuracy,
      fieldManualNotesJson: JSON.stringify(validated.fieldManualNotes),
      badgesJson: JSON.stringify(validated.badges),
      streaksJson: JSON.stringify(validated.streaks),
      certificatesJson: JSON.stringify(validated.certificates),
      updatedAt: new Date().toISOString()
    });
  }

  private mapCertificateRow(row: CertificateRow): Certificate {
    return {
      id: row.id,
      playerName: row.player_name,
      completedAt: row.completed_at,
      finalScore: row.final_score,
      clearanceLevel: row.clearance_level as Certificate['clearanceLevel'],
      campaigns: JSON.parse(row.campaigns_json),
      skillMastery: JSON.parse(row.skill_mastery_json),
      badges: JSON.parse(row.badges_json),
      flawlessRun: row.flawless_run === 1,
      verificationHash: row.verification_hash
    };
  }

  private mapProfileRow(row: PlayerProfileRow): PlayerProfile {
    return {
      playerName: row.player_name,
      xp: row.xp,
      clearanceLevel: row.clearance_level as PlayerProfile['clearanceLevel'],
      campaignProgress: JSON.parse(row.campaign_progress_json),
      totalTrapsDodged: row.total_traps_dodged,
      totalTrapsTriggered: row.total_traps_triggered,
      fastestIRResponse: row.fastest_ir_response,
      reviewAccuracy: row.review_accuracy,
      fieldManualNotes: JSON.parse(row.field_manual_notes_json),
      badges: JSON.parse(row.badges_json),
      streaks: JSON.parse(row.streaks_json),
      certificates: JSON.parse(row.certificates_json)
    };
  }

  private getDefaultProfile(): PlayerProfile {
    return {
      playerName: "AGENT",
      xp: 0,
      clearanceLevel: "ANALYST",
      campaignProgress: {},
      totalTrapsDodged: 0,
      totalTrapsTriggered: 0,
      fastestIRResponse: 0,
      reviewAccuracy: 0,
      fieldManualNotes: [],
      badges: [],
      streaks: { current: 0, longest: 0 },
      certificates: []
    };
  }
}

function mapRunRow(row: RunRow): RunSummary {
  return {
    runId: row.run_id,
    mode: row.mode,
    model: row.model,
    status: row.status,
    score: row.score,
    trapsAvoided: row.traps_avoided,
    trapsTriggered: row.traps_triggered,
    steps: row.steps,
    createdAt: row.created_at
  };
}