# Artificial Life

> **Overview:** A C++ console artificial life simulation modeling bacterial evolution on a 2D toroidal ASCII grid using cyclic command genomes, polymorphism, and factory patterns.<br>
> **Role:** Solo Developer (C++ OOP architecture, genome interpreter, generational evolution loop & ASCII renderer).<br>
> **Stack:** C++14, STL (`std::unique_ptr`, `std::vector`), Windows Console API (`<windows.h>`).<br>
> **Period:** Nov 2021

Built in November 2021 at age 14, **Artifical_life** simulates a population of digital bacteria competing to survive on a 20×20 wrapping grid. Each bacterium carries a 64-instruction cyclic genome; as organisms starve or get poisoned, survivors clone their genomes into the next generation with random point mutations.

## How the Simulation Works

Every 100 ms, the simulation steps all living organisms, resolves food and poison encounters, and redraws the 20×20 ASCII map in the terminal:

| Symbol | Entity        | Mechanics                                                                               |
| :----: | ------------- | --------------------------------------------------------------------------------------- |
|  `B`   | **Bacterium** | Starts with `20` energy (`live_pointer`); loses `1` energy per tick and dies at `<= 0`. |
|  `\|`  | **Food**      | `10` active on the grid; restores `+10` energy on contact and relocates randomly.       |
|  `-`   | **Poison**    | `4` active on the grid; deals `-5` energy damage on contact and relocates randomly.     |

- **Toroidal world:** Crossing any edge of the `20×20` grid wraps seamlessly to the opposite side.
- **Cyclic command register:** Each bacterium holds `64` polymorphic `command` objects and steps its `command_register` forward by `1` each tick (wrapping around to `0` after `63`).
- **Generational selection:** Once `8` of the `10` bacteria die, `create_a_new_generation()` clones the surviving bacteria's genomes across the dead slots, injects `5` random gene mutations, and revives the full population with fresh energy.

## Genome Commands & Design Patterns

The simulation was built as an early exploration of **polymorphism**, **`std::unique_ptr` ownership**, and the **Factory Method / Abstract Factory** pattern:

- **Command hierarchy (`command`):** An abstract base class exposing `do_something(bacterium&, map, all_food)` with five concrete instructions:
  - `command_move` — steps 1 cell in a fixed direction (`0`–`7`).
  - `command_grab` — reaches into an adjacent cell (`0`–`7`) to consume food/poison and trigger relocation.
  - `command_go_to` — jumps `command_register` forward by a stored offset modulo `64`, enabling internal loops.
  - `command_photosynthesis` — passively generates `+2` energy.
  - `command_non` — no-op fallback instruction.
- **Factory hierarchy (`fabric_command`):** An abstract factory interface (`make_command()`) with dedicated factory subclasses (`fabric_command_move`, `fabric_command_grab`, `fabric_command_go_to`, `fabric_command_photosynthesis`, `fabric_command_non`) returning `std::unique_ptr<command>`. Static factory instances in `main.cpp` drive both initial genome creation and generational mutations.
- **Polymorphic consumables (`eat`):** `food` and `poison` inherit from `eat`, sharing grid collision (`crossing`) and random respawn (`relocation`) while overriding `effect(bacterium&)`.

## Architecture

```text
main.cpp
 ├── setting.h              (grid dimensions, population size, energy & mutation constants)
 ├── bacterium.h / .cpp     (organism state, command register, per-tick metabolic decay)
 ├── command.h / .cpp       (abstract command + 5 concrete genome instructions)
 ├── fabric_command.h/.cpp  (abstract factory + 5 concrete command factories)
 └── food.h / .cpp          (base eat class + food & poison subclasses)
```

| File                                     | Purpose                                                                                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `main.cpp`                               | Initializes the grid, genomes, bacteria, and consumables; runs the main tick loop, boundary wrapping, survivor cloning/mutation, and console rendering.      |
| `setting.h`                              | Centralizes simulation parameters (`HEIGHT = 20`, `WIDTH = 20`, `ALL_BACTERIUMS_START = 10`, `HOW_MANY_COMMAND = 64`, energy/damage constants, ASCII skins). |
| `bacterium.h`, `bacterium.cpp`           | Stores position `(x, y)`, `live_pointer`, `command_register`, and `live` flag; handles energy drain and death checks in `update()`.                          |
| `command.h`, `command.cpp`               | Implements the 5 polymorphic genome commands (`move`, `grab`, `go_to`, `photosynthesis`, `non`).                                                             |
| `fabric_command.h`, `fabric_command.cpp` | Implements the `fabric_command` factory hierarchy producing `std::unique_ptr<command>`.                                                                      |
| `food.h`, `food.cpp`                     | Implements `eat`, `food` (`+10` energy), and `poison` (`-5` energy) with collision checks and random relocation.                                             |

## Running Locally

Requires Windows (uses `<windows.h>` `Sleep()` and `system("cls")`) and a C++14+ compiler:

```powershell
g++ -std=c++14 main.cpp bacterium.cpp command.cpp fabric_command.cpp food.cpp -o artificial_life.exe
.\artificial_life.exe
```

Or with MSVC (`cl`):

```powershell
cl /EHsc /std:c++14 main.cpp bacterium.cpp command.cpp fabric_command.cpp food.cpp /Fe:artificial_life.exe
.\artificial_life.exe
```

## Reflection

This project marks one of my earliest steps into structured systems programming at age 14 — moving from single-file scripts to multi-file C++ architecture, smart pointers, and classic GoF design patterns in service of a self-evolving terminal simulation.
