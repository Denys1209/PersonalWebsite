# Country Game in Console

> **Overview:** Turn-based nation-building console strategy game simulating individual citizens, industrial supply chains, military conquest, and autonomous AI nations — my first major multi-file C++ OOP project, built at age 13.<br>
> **Role:** Solo Developer (C++ game loop, OOP class hierarchy, socioeconomic simulation, AI bot logic & console UI).<br>
> **Stack:** C++, STL (`std::list`, `std::map`, `std::vector`, `<algorithm>`), Windows Console.<br>
> **Period:** Jul 2021

A turn-based strategy game written in C++ where you govern a nation through a console interface—balancing tax policy, five socioeconomic classes, resource extraction and processing factories, public buildings, and military forces against autonomous AI-controlled rival countries.

Built in July 2021 at age 13, this was my first substantial multi-file C++ object-oriented project, marking the transition from single-file exercises to designing stateful simulations across headers, classes, and inheritance hierarchies.

## Features

- **Individual Citizen Simulation:** Every citizen is represented by a `person` object with a generated salary (`0–999`), government support (`50–99`), unrest counter (`bunt`), and socioeconomic tier (`A`–`E`), each with its own living-wage threshold (`750`, `650`, `450`, `300`, `130`). Population grows organically by ~1% per turn.
- **Taxation & Welfare Policy:** Adjust the national tax rate and set targeted tax relief (`benefits_for_the_population`) per welfare class to keep public approval above the rebellion threshold while funding the state.
- **Two-Tier Industrial Economy:**
  - **Small Businesses (`fabric`):** Extract raw resources (`number_1`–`number_3`) for `+100` production per turn.
  - **Processing Factories (`fabric_consumes_resources`):** Consume `10` units/turn of raw resources to manufacture higher-value goods (`number_4`, `number_5`) at `+100` output per turn.
  - **Public Buildings (`public_buildings`):** Boost government support across the entire population (`+3`), with a doubled bonus (`+6`) for a targeted welfare tier.
- **Military & World Conquest:** Recruit or disband `infantryman`, `artillery`, and `tanks`, each with distinct cost, combat power, and per-turn maintenance. Inspect rival nations in the `world` menu and invade weaker countries to annex their population, half their resource production, and half their treasury.
- **Autonomous AI Bot Nations:** Three AI countries (`NAME_0`, `NAME_1`, `NAME_2`) evolve each turn—adjusting taxes based on approval, building factories when affordable, expanding armies during surplus turns, and disbanding units when income drops.
- **Revolutions & Failure States:** Dropping below `25` average support triggers revolutions and popular uprisings; falling below `-1000` money triggers an army rebellion and ends the game.

## Architecture

The codebase splits simulation state, player UI, AI logic, and domain entities across two inheritance trees and standalone entity classes:

```text
country (turn update, taxes, economy, population, army, revolutions, conquest)
├── country_pleyr (interactive console menus & win/loss handling)
└── country_bot   (rule-based AI decision loop)

buildings (base name & cost)
├── fabric (raw resource producer)
│   └── fabric_consumes_resources (resource-converting factory)
└── public_buildings (community support with class affinity)

person (individual citizen model)
unit   (military unit stats: price, power, maintenance)
```

| File(s)                                                    | Purpose                                                                                                                      |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `game_country.cpp`                                         | Entry point (`main`), turn loop, and bot update driver.                                                                      |
| `country.h` / `country.cpp`                                | Core `country` simulation: per-citizen taxation, resource revenue, army upkeep, revolutions, and `seizure_of_the_country()`. |
| `country_pleyr.h` / `country_pleyr.cpp`                    | Console UI menus for taxes, warehouse, market prices, construction, welfare, benefits, army, news, and world conquest.       |
| `country_bot.h` / `country_bot.cpp`                        | AI nation controller (`update_game_bot()`) automating tax, building, and military decisions.                                 |
| `buildings.h`, `fabric.h`, `public_buildings.h` (+ `.cpp`) | Building inheritance hierarchy for primary producers, secondary factories, and public buildings.                             |
| `person.h` / `person.cpp`                                  | Citizen salary, welfare tier assignment, living-wage checks, and support/unrest calculation.                                 |
| `unit.h` / `unit.cpp`                                      | Military unit definitions (`infantryman`, `artillery`, `tanks`).                                                             |
| `setting.h`                                                | Static game configuration: resource prices, building catalogs, unit definitions, and starting AI countries.                  |

## Building & Running

Targets the Windows console (`system("cls")`) and compiles with any standard C++17 compiler (MSVC or MinGW):

```powershell
# MSVC
cl /EHsc /std:c++17 *.cpp /Fe:country_game.exe
.\country_game.exe

# MinGW / g++
g++ -std=c++17 *.cpp -o country_game.exe
.\country_game.exe
```

## Early Roots

Preserved as originally written in 2021, this project captures my earliest hands-on exploration of C++ object-oriented design, STL containers and lambdas, and multi-agent turn-based game loops—laying the foundation for the systems and software engineering work that followed.
