# Tropico in the Console

> **Overview:** Turn-based political and economic strategy game for the terminal inspired by _Tropico_, simulating individual citizens, political factions, taxation, a 12-resource supply chain, and random crises in 763 lines of pure Python.<br>
> **Role:** Solo Developer (game design, object-oriented simulation engine, CLI loop).<br>
> **Stack:** Python 3 (Standard Library).<br>
> **Period:** Dec 2020

My earliest public GitHub repository, written in December 2020 at age 13. The entire simulation runs in a single 763-line Python file (`main.py`) with zero external dependencies, modeling a small island nation where every turn requires balancing treasury solvency, resource supply chains, political factions, and citizen loyalty.

## Core Gameplay Mechanics

### Political Factions

Three ideological factions compete for influence, each starting with a random loyalty between `50` and `100` and passively losing `1` loyalty per turn:

- **Militarists** (`MIL` / `миллитаристы`)
- **Communists** (`KOM` / `коммунисты`)
- **Christians** (`XRIST` / `христиане`)

### Citizens, Social Classes, Loyalty & Taxation

The nation starts with **100 citizens** and grows by **2% per turn**. Each citizen is simulated individually (`man`) with a political faction, a random salary (`1,000–6,000`), an initial loyalty (`50–100`, capped at `100`), and an unrest (`bunt`) counter.

Citizens are placed into **4 social classes** by salary, each with a subsistence threshold:

| Class   | Salary Range    | Subsistence Threshold |
| ------- | --------------- | --------------------- |
| Class 1 | `5,000 – 6,000` | `3,500`               |
| Class 2 | `4,000 – 4,999` | `3,000`               |
| Class 3 | `3,000 – 3,999` | `2,500`               |
| Class 4 | `1,000 – 2,999` | `2,400`               |

- **Taxation & Unrest:** Base income tax starts at **20%** and can be adjusted alongside per-class or per-faction reliefs and extra levies. When a citizen's tax burden exceeds their class threshold, loyalty drops by `1 + int(tax / 10)` and unrest rises by `int(tax / 10)`; otherwise unrest decays by `1`. Citizens below `50` loyalty pay a reduced effective tax rate (`tax_rate - unrest`), modeling tax evasion.
- **Loyalty Drift:** Every turn, citizen loyalty shifts by `±1` relative to their faction's loyalty and decays by `-3`.

### Economy, Resources & Buildings

The simulation tracks **12 resources** (Oil, Gold, Steel, Uranium, Chrome, Wood, Wheat, Planks, Tobacco, Corn, Hides, and Chemicals) across per-turn output and warehouse stock. Extraction buildings supply raw materials, while processing factories consume them for recurring revenue. Any resource deficit triggers an automatic import penalty of **$15,000 per missing unit**.

Buildings are split into **5 categories**:

| Category   | Class                    | Examples & Effect                                                                                                           |
| ---------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Profit     | `bilding_profid`         | _Bank_ — direct recurring income (`+$10,000`/turn).                                                                         |
| Popularity | `bilding_from_populeter` | _Pub_, _Circus_, _Film Studio_, _Theater_, _Stadium_ — immediate population-wide loyalty boost (`+5` to `+40`) with upkeep. |
| Faction    | `bilding_par`            | _Police Station_, _Church_, _Union House_ — `+10` loyalty to one faction, `-10` to a rival faction, plus upkeep.            |
| Extraction | `Fabric`                 | 12 resource producers (e.g., _Oil Rig_, _Gold Mine_, _Uranium Mine_, _Wheat Fields_, _Sawmill_).                            |
| Processing | `Fabric_proizwot`        | 12 resource-consuming factories (e.g., _Bakery Plant_, _Shipyard_, _Cigar Factory_, _Nuclear Power Plant_).                 |

### Turn Loop, Random Events & Loss Conditions

Each turn presents a 6-option CLI menu (Factions, Taxes, Population, Construction, Next Turn, Warehouse Resources). Advancing a turn grows the population, settles taxes, building upkeep/profit, and resource production/consumption, updates loyalty, and triggers periodic events:

- **Every 4 turns (Positive):** Foreign aid (`$10,000–$100,000` grant) or a permanent profit boost (`+$1,000–$10,000`/turn).
- **Every 6 turns (Crisis):** Epidemic (10% population loss at `$5,000` per casualty), natural disaster (destroying a constructed building), or a political crisis (`-5` to `-20` loyalty for a random faction).
- **Game Over:** Treasury falls below `-$1,000` (**Bankruptcy**) or average citizen loyalty drops below `0` (**Revolution**).

## Code Structure

All logic resides in a single file (`main.py`, 763 lines) built around object-oriented simulation classes:

- **Building models:** `Fabric`, `Fabric_proizwot`, `bilding_par`, `bilding_from_populeter`, and `bilding_profid`.
- **Agent & faction models:** `man` (individual citizen simulation) and `pati` (political faction state).
- **Simulation engine:** `country` (with nested `resurs`, `taxt_par`, and `taxt_man` classes), plus the `menu()` and top-level turn loop.

## Running Locally

Requires **Python 3** (standard library only — `random` and `time`). In-game console prompts are in Russian.

```bash
python main.py
```

## Early Roots

Written at age 13 as my first public repository, this project represents the starting point of my programming journey — diving straight into object-oriented modeling, agent-level simulation, and stateful game loops before learning formal software architecture or testing. Preserved as-is in `main.py`, it marks where everything began.
