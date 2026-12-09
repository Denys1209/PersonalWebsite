# language-of-programming

> **Overview:** Custom tree-walking programming language interpreter built from scratch in C++ with zero external dependencies.<br>
> **Role:** Solo Developer (lexer, recursive-descent parser, AST evaluator, runtime value system & scoped environment).<br>
> **Stack:** C++ (STL), Hand-Written Lexer & Recursive-Descent Parser, OOP AST.<br>
> **Period:** 2022–2023

A hand-written C++ interpreter that lexes, parses, and executes a custom C-like scripting language directly from source files (`program.txt`). Built without parser generators or external libraries, it supports dynamic variable re-typing, multidimensional lists, user-defined functions with value or `&` reference parameters, nested `struct` types, and interactive console I/O.

## Architecture

```text
program.txt
    │
    ▼
Lexer (Lexer.h / Lexer.cpp)
    │  std::vector<Token>
    ▼
Recursive-Descent Parser (Parser.h / Parser.cpp)
    │  std::list<std::shared_ptr<Statement>>
    ▼
Tree-Walking Evaluator (Statement::execute / Expression::eval)
    │
    ▼
Scoped Environment (List_variables → std::forward_list<std::shared_ptr<Veriables>>)
```

| Layer                  | Key Files                                                                                                                    | Purpose                                                                                                                                                                                                                                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entry Point**        | `language of programming.cpp`                                                                                                | Reads `program.txt`, runs `Lexer::tokenize()`, builds the AST with `Parser::parse()`, and executes each top-level statement.                                                                                                                                                                                              |
| **Lexer**              | `Lexer.h`, `Lexer.cpp`, `Token.h`, `Token_Types.h`                                                                           | Scans numbers (integers & decimals), identifiers, keywords, string literals (`\n`, `\"`), operators, and `//` / `/* ... */` comments.                                                                                                                                                                                     |
| **Parser**             | `Parser.h`, `Parser.cpp`                                                                                                     | Recursive-descent parser implementing precedence from `\|\|` down through `&&`, `==`/`!=`, `<`/`>`/`<=`/`>=`, `+`/`-`, `*`/`/`, unary `-`, and primary expressions.                                                                                                                                                       |
| **AST Nodes**          | `Statement.h`, `Expression.h`, and ~30 concrete node classes                                                                 | Separate `Statement` (`IfStatement`, `WhileStatement`, `ForStatement`, `DoWhileStatement`, `BlockStatement`, `FunctionDefineStatement`, `StructDefineStatement`, etc.) and `Expression` (`BinaryExpression`, `ConditionalExpression`, `FunctionExpression`, `ListAccessExpression`, `PointExpression`, etc.) hierarchies. |
| **Runtime Values**     | `Value.h`, `IntValue`, `FloatValue`, `DoubleValue`, `BoolValue`, `StringValue`, `ListValue`, `ReferenceValue`, `StructValue` | Polymorphic `std::shared_ptr<Value>` hierarchy handling type conversions, operator dispatch, list indexing, and struct member lookup.                                                                                                                                                                                     |
| **Scoped Environment** | `List_variables.h/.cpp`, `Veriables.h/.cpp`                                                                                  | Lexically stacked symbol tables (`std::forward_list`) pushed on block/function entry and popped on exit, storing variables, functions, and struct schemas.                                                                                                                                                                |

## Language Highlights

- **Data types:** `int`, `bool`, `float`, `double`, `string`, `list` (1D, multidimensional, and sized `list buf[30]`), `ref` aliases, and user-defined `struct`s with nested `.` member access.
- **Control flow:** `if` / `else if` / `else`, `while`, `for`, `do ... while`, `break`, `continue`, and `return` (implemented via structured exception unwinding that cleans up block scope frames).
- **Functions:** Declared with `void name(a, &b)` — supports both pass-by-value (with deep copying for structs) and pass-by-reference (`&` wrapped in `ReferenceValue`), as well as returning values with `return`.
- **Dynamic re-typing:** Re-declaring an existing variable in the current scope (e.g. `int x = 5` followed by `string x`) converts the stored value to the new type.
- **Built-in constants & functions:** `PI`, `E`, `GOLDEN_RATIO`, `true`, `false`, plus `sin(degrees)`, `len(list)`, `system(cmd)`, and `getBatton()` (single-keypress console input via Windows `_getch()`).

## Syntax Example

```text
struct Position {
    int x
    int y
}

void moveRight(&pos, step) {
    pos.x = pos.x + step
}

Position player
player.x = 3
player.y = 3
moveRight(player, 2)
print "Player X: " + player.x + "\n"

list grid = {
    {1, 2, 3},
    {4, 5, 6}
}
for int i = 0; i < len(grid); i = i + 1 {
    print grid[i]
    print "\n"
}
```

## Building & Running

Targets Windows (MSVC or MinGW-w64) due to `<conio.h>` (`_getch()`) and MSVC-style `std::exception(const char*)` usage:

```powershell
cl /EHsc /std:c++17 *.cpp /Fe:interpreter.exe
.\interpreter.exe
```

The interpreter reads `program.txt` from the working directory. The repository includes `program.txt` (exercising lists, loops, references, structs, and a WASD ASCII map walker) and `program2.txt`.

## Engineering Notes & Known Limitations

Preserved from 2022–2023 as an early systems/compilers learning project, the codebase has a few known quirks:

- `Lexer.h` maps `float` and `double` declaration keywords to `Token_type::INT` (decimal literals and `sin()` still evaluate to `DoubleValue`).
- Two-character operators (`==`, `!=`, `<=`, `>=`, `&&`, `||`) require a trailing space in the lexer (`peek(2) == ' '`).
- `!` is tokenized as `Token_type::NO` but not wired into `Parser::unary()`.
- `getBatton()` is spelled with an `a` in `Veriables.cpp`, and `main()` reads a hardcoded `program.txt`.
