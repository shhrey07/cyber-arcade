# Game guide

Start the [local server](README.md#quick-start) and open the paths below. The filters and search box on the homepage also find games by skill.

## Coding path

| Game | Route | Five stages |
| --- | --- | --- |
| Byte Quest | `/play/byte-quest` | Call a function, jump over a gap, control a loop, repeat two actions, combine setup and repetition |
| Orbit Shift | `/play/orbit-shift` | Reverse the list, rotate it, mirror the lanes, compose two actions, plan three transformations |
| Castle Logic | `/play/castle-logic` | Require both items, accept either, reject a revoked item, test for absence, grant an exception |

**Byte Quest.** Each `step();` moves one tile. Each `jump();` moves two. Land on every gem and skip every gap. Use one command per line. You can use Ctrl or Command + Enter to run your program. A supported loop looks like this.

```js
for (let i = 0; i < 2; i++) {
  step();
}
```

The interpreter accepts a single loop with a count from 1 to 9, up to 30 expanded moves and 600 characters. The supported calls are game functions. Read the trace to identify the line that moved Byte.

**Orbit Shift.** Each array entry chooses a lane for one ring. Lane 0 is at the top. `reverse()` reverses the array, `push(shift())` represents moving the first entry to the end, and `map(x => 2 - x)` swaps the top and bottom lanes. Reset restores the original route and move budget.

**Castle Logic.** A guest can carry a key, a seal, both or neither. Each rule uses one test for each item. A leading `!` flips that test. Try the rule and compare the first unexpected result with the goal.

## Security library

| Game | Route | Activity |
| --- | --- | --- |
| Phish Detective | `/games/phish-detective` | Choose safer responses to suspicious requests |
| Agent Heist | `/agent-heist` | Watch a simulated agent handle planted distractions and replay its decisions |
| Night Lockdown | `/games/office-sweep` | Spot 12 risks across three office floors |
| Firewall Defense | `/games/firewall-defense` | Evaluate database and authorization scenarios |
| Packet Path | `/games/packet-path` | Make decisions about data handling |
| SOC Night Shift | `/games/soc-night-shift` | Prioritize incident response decisions |
| Network Guardian | `/games/network-guardian` | Review network safety choices |
| AppSec Arena | `/games/appsec-arena` | Review application safety scenarios |
| Cloud Fortress | `/games/cloud-fortress` | Choose safer cloud settings |
| IR War Room | `/games/ir-war-room` | Choose how to respond to incidents |
| Bastion Defense | `/games/bastion-defense` | Defend a castle through eight choices across four waves |
| Signal Snip | `/games/signal-snip` | Cut the incorrect options and leave the correct wire intact |
| Code Vault | `/games/code-vault` | Select the safer code change and read the explanation |

Several security missions share a three-heart quiz format and draw from the same lesson bank. You can review the material at `/field-manual`.

## More routes

`/progress` shows device-local arcade XP. `/profile` shows the separate server profile. `/benchmark` measures recorded demo runs. The case editor, race and replay routes remain available. Earlier experiments also remain at `/game/office-patrol`, `/play/security-sweep`, `/play/phish-hunter`, `/play/password-fortress` and `/play/code-detective`. Those experiments are outside the 16-card catalog.
