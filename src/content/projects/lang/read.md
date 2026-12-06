# `lang` — Custom Lisp Language + From-Scratch LLM

[![CI](https://github.com/Denys1209/lang/actions/workflows/ci.yml/badge.svg)](https://github.com/Denys1209/lang/actions/workflows/ci.yml)
![Rust](https://img.shields.io/badge/Rust-Interpreter%20%26%20Datagen-orange?logo=rust)
![PyTorch](https://img.shields.io/badge/PyTorch-5.16M%20Transformer%20(CUDA)-EE4C2C?logo=pytorch)

A minimalist S-expression programming language (**`lang`**) implemented from scratch in **Rust** (zero external crate dependencies), paired with a **from-scratch 5.16M-parameter PyTorch Transformer** trained on CUDA to translate natural English instructions into verified, executable `lang` code.

---

## Live Demo & Benchmarks

### Rust Unit Tests + Live English → `lang` Generation
![Rust tests and live LLM demo](projects/lang/demo-terminal.png)

### Held-Out Execution Benchmark (`500` Unseen Prompts)
Every generated program is piped directly into `lang batch-eval` to verify syntax, runtime safety, and exact output match (**Pass@1**):

![Held-out benchmark results](projects/lang/eval-results.png)

---

## Architecture Diagrams

### 1. End-to-End System Pipeline
Owning both the language runtime and the model enables **verified synthetic data generation** and **execution-based evaluation**:

```mermaid
flowchart LR
    subgraph Rust["Rust Runtime (`lang`)"]
        GEN["Synthetic Data Generator\n(datagen.rs)"] --> VER["Fuel-Limited Evaluator\n(eval.rs)"]
        VER --> DATA["Verified JSONL Dataset\n(train / val / test)"]
    end

    subgraph PyTorch["From-Scratch LLM (PyTorch + CUDA)"]
        DATA --> TOK["Lossless Tokenizer\n(162 tokens)"]
        TOK --> TRAIN["5.16M Transformer\n(bf16 Training + Prompt Masking)"]
        TRAIN --> CKPT["Checkpoint\n(best.pt)"]
    end

    subgraph Inference["Interactive & Automated Eval"]
        USER["English Prompt"] --> CKPT
        CKPT --> CODE["Generated `lang` Code"]
        CODE --> EXEC["lang.exe eval / batch-eval"]
        EXEC --> OUT["Verified Output & Pass@1"]
    end
```

### 2. `lang` Interpreter Pipeline (`src/`)
```mermaid
flowchart TD
    SRC["Source Code\n(map (fn (x) (* x 2)) (list 1 2 3))"] --> LEX["Lexer (lexer.rs)\nTokens, literals, comments"]
    LEX --> PARSE["Recursive Descent Parser (parser.rs)\nNested S-Expression AST"]
    PARSE --> EVAL["Tree-Walking Evaluator (eval.rs)\nFuel Limit (50k steps) & Depth Guard (96)"]
    ENV["Lexical Env Chain (ast.rs)\nClosures & Scopes"] <--> EVAL
    BI["Built-ins (builtins.rs)\nMath, Logic, Lists, map/filter/fold"] <--> EVAL
    EVAL --> VAL["Result Value\n(2 4 6)"]
```

### 3. From-Scratch Transformer Architecture (`llm/model.py`)
```mermaid
flowchart TD
    IN["Input Sequence\n<BOS> prompt tokens <SEP> code tokens"] --> EMB["Token Embedding\n(162 x 256)"]
    EMB --> B["6x Transformer Blocks"]

    subgraph Block["Inside Each Transformer Block"]
        N1["RMSNorm"] --> ATTN["Causal Multi-Head Attention\n(8 heads, RoPE, Flash/SDPA)"]
        ATTN --> R1["Residual Add"]
        R1 --> N2["RMSNorm"]
        N2 --> FFN["SwiGLU Feed-Forward\n(d_ff = 768)"]
        FFN --> R2["Residual Add"]
    end

    B --> NF["Final RMSNorm"]
    NF --> HEAD["Weight-Tied LM Head\n(256 -> 162 logits)"]
    HEAD --> OUT["Next `lang` Token\n(Prompt tokens masked with -100 during training)"]
```

---

## `lang` Language Overview

`lang` is a clean S-expression Lisp with lexical closures, recursion, higher-order list operations, checked integer arithmetic, and built-in fuel/recursion-depth safety guards so LLM-generated code can never hang in an infinite loop.

### Example (`examples/demo.lang`)
```lisp
; Recursive factorial
(defn fact (n)
  (if (<= n 1)
      1
      (* n (fact (- n 1)))))

(print (fact 6)) ; => 720

; Higher-order pipeline: sum of squares of even numbers from 1 to 10
(def nums (range 1 11))
(def evens (filter even? nums))
(def squares (map (fn (x) (* x x)) evens))
(print (sum squares)) ; => 220
```

### Reference
| Category | Forms / Built-ins |
| :--- | :--- |
| **Special Forms** | `def`, `defn`, `fn`, `let`, `if`, `do`, `and`, `or`, `quote` |
| **Arithmetic** | `+`, `-`, `*`, `/`, `%`, `abs`, `neg`, `pow`, `min`, `max`, `even?`, `odd?` |
| **Comparisons & Logic** | `=`, `!=`, `<`, `>`, `<=`, `>=`, `not` |
| **Lists** | `list`, `cons`, `head`, `tail`, `len`, `empty?`, `append`, `reverse`, `range`, `nth`, `sum`, `prod`, `sort`, `take`, `drop` |
| **Higher-Order & I/O** | `map`, `filter`, `fold`, `print` |

---

## Quick Start

### 1. Build & Test `lang` (Rust)
```powershell
cargo test
cargo build --release

# Interactive REPL
.\target\release\lang.exe repl

# Run a script
.\target\release\lang.exe run .\examples\demo.lang

# Evaluate a single expression
.\target\release\lang.exe eval "(sum (map (fn (x) (* x x)) (list 1 2 3 4)))"
```

### 2. Generate Verified Synthetic Dataset
Generates `40,000` unique `(prompt, code, result)` pairs (`36,000` train / `2,000` val / `2,000` test), executing every program through `lang` to guarantee 100% validity:
```powershell
.\target\release\lang.exe gen-data .\data 40000 42
```

### 3. Set Up Python & Train the Transformer (CUDA)
```powershell
python -m venv .\llm\.venv
.\llm\.venv\Scripts\pip.exe install torch --index-url https://download.pytorch.org/whl/cu126

# Train 5.16M-param Transformer from scratch (~3.3 min on RTX 4070)
.\llm\.venv\Scripts\python.exe .\llm\train.py --epochs 12
```

### 4. Evaluate & Chat with Your Trained Model
```powershell
# Automated execution benchmark on held-out test prompts
.\llm\.venv\Scripts\python.exe .\llm\evaluate.py --limit 500

# Interactive Natural Language -> `lang` assistant (generates + executes live!)
.\llm\.venv\Scripts\python.exe .\llm\generate.py
```

---

## Project Structure

```text
lang/
├── .github/workflows/ci.yml   # GitHub Actions CI (Rust + Python LLM tests)
├── Cargo.toml                 # Zero-dependency Rust crate config
├── projects/lang/                      # README screenshots
├── examples/demo.lang         # Example `lang` program
├── src/
│   ├── main.rs                # CLI: repl, run, eval, batch-eval, gen-data
│   ├── lexer.rs               # S-expression tokenizer
│   ├── ast.rs                 # Expr AST, runtime Values, lexical Env
│   ├── parser.rs              # Recursive descent parser
│   ├── eval.rs                # Fuel-limited evaluator & special forms
│   ├── builtins.rs            # Math, logic, list, and higher-order builtins
│   ├── datagen.rs             # Verified synthetic NL -> `lang` generator
│   └── tests.rs               # Rust unit tests
└── llm/
    ├── tokenizer.py           # Lossless word/operator/single-digit tokenizer
    ├── model.py               # Modern GPT (RMSNorm, RoPE, SwiGLU, SDPA)
    ├── train.py               # CUDA bf16 training loop with prompt masking
    ├── evaluate.py            # Execution-based Pass@1 benchmark via `lang`
    ├── generate.py            # Interactive NL -> `lang` CLI
    └── test_llm.py            # Python unit tests for tokenizer & model
```

---

## Training & Generalization Notes

- **Hardware**: NVIDIA GeForce RTX 4070 Laptop GPU (8 GB VRAM)
- **Model**: `5,156,608` parameters (`d_model=256`, `6` layers, `8` heads, `d_ff=768`), vocabulary size `162`
- **Training**: `12` epochs in `bf16` (`199s` total), `train_loss: 1.0079 -> 0.0003`, best `val_loss: 0.0001`
- **Distribution boundary**: Because single-digit tokenization lets the model compose numbers, it generalizes cleanly to unseen 2-digit lists (`11, 14, 20, 33`), while 3-digit inputs outside the generator's `-50..99` range (e.g. `123 + 456`) currently truncate to 2 digits—a straightforward next improvement in `src/datagen.rs`.

## CI/CD
Every push and pull request to `main` automatically runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml):
- **`rust-lang`**: `cargo test`, `cargo build --release`, `demo.lang` smoke test, and `gen-data` smoke test.
- **`python-llm`**: Python `unittest` suite verifying lossless tokenization and Transformer forward/generation passes.
