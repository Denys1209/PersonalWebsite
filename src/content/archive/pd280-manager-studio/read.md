# PD280 IManager Studio — POS Display Hardware Controller

> **Overview:** C# WinForms desktop studio interfacing with PD280/PD290I POS hardware displays over COM serial ports via native DLL P/Invoke (`TPD280DLL.dll`) for text, graphics, QR codes, and multi-frame slideshows.<br>
> **Role:** Solo Desktop & Hardware Integration Engineer (P/Invoke interop layer, frame/slideshow engine, and WinForms UI).<br>
> **Stack:** C#, .NET 8, Windows Forms, P/Invoke (`DllImport`), `System.IO.Ports`, Native C/C++ DLL (`TPD280DLL.dll`).<br>
> **Period:** April 2024

A real-world hardware integration tool built to control **PD280 / PD290I** serial customer displays directly from Windows. It bridges managed .NET 8 code to a vendor native DLL over COM serial ports and adds a composable multi-frame slideshow studio on top of the low-level device API.

<img src="projects/pd280-i-manager-studio/main-window.webp" alt="PD280 IManager Studio Main Window" width="1381" height="759" />

## Features

- **COM Serial Management:** Auto-detects active COM ports via `SerialPort.GetPortNames()` and connects at `9600–115200` baud.
- **Native DLL P/Invoke Wrapper:** Declares and wraps 10 functions in `TPD280DLL.dll` (`OpenComm`, `CloseComm`, `DSP_Init`, `DSP_Restart`, `DSP_SetStyle`, `DSP_UploadPicture`, `DSP_ShowPicture`, `DSP_ShowQrCode`, `DSP_ShowFixedText`, `DSP_ShowDynamicText`) with an error-code decoder for hardware status codes `0–12`.
- **Live Display Controls:** Render static text, updatable dynamic text (IDs `1–20`) with ARGB color selection, QR codes, and uploaded `.jpg`/`.png` graphics across onboard slots (`logo`, `image1`–`image5`) on the `240 × 320` screen.
- **Multi-Frame Slideshow Builder:** Compose named `DisplayFrame` slides from polymorphic `IItem` elements with per-slide durations and play/stop them on a background thread using `CancellationTokenSource`.

<img src="projects/pd280-i-manager-studio/frame-builder.webp" alt="PD280 Frame Builder Dialog" width="578" height="733" />

## Architecture

```mermaid
flowchart LR
    UI["WinForms UI<br/>Form1 · CreateNewFrameForm · ItemsForm/*"] --> DM["DisplayManager<br/>COM session & slideshow worker thread"]
    DM --> F["DisplayFrame (IDisplayFrame)<br/>StaticText · DynamicText · QrCode · Img"]
    F --> DM
    DM --> PI["PD280Functions<br/>P/Invoke wrapper & error decoder"]
    PI -- "DllImport" --> DLL["TPD280DLL.dll + TZINT.dll"]
    DLL -- "RS-232 / COM Serial" --> HW["PD280 / PD290I Display"]
```

| Component                            | Purpose                                                                                                                          |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `PD280Functions.cs`                  | `[DllImport]` declarations for `TPD280DLL.dll` and `HandleError(int)` decoding for codes `0–12`.                                 |
| `DisplayManager.cs`                  | Session lifecycle, display drawing helpers, and background slideshow loop (`Thread` + `CancellationTokenSource`).                |
| `Frame/DisplayFrame.cs`              | Ordered slide container executing each `IItem` and waiting `WaitAfterDisplay` seconds between frames.                            |
| `Frame/Items/`                       | `IItem` implementations (`StaticTextItem`, `DynamicTextItem`, `QrCodeItem`, `ImgItem`) sharing `(X, Y)` positioning from `Item`. |
| `Form1.cs` & `CreateNewFrameForm.cs` | Main hardware control panel and modal slide/item composer.                                                                       |

## Running Locally

Requires Windows and the [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0). The UI runs without hardware attached; actual device commands require a PD280/PD290I display on a COM port.

```powershell
dotnet build WinFormsPD280/WinFormsPD280.csproj -c Release -p:Platform=x86
dotnet run --project WinFormsPD280/WinFormsPD280.csproj -c Release -p:Platform=x86
```

## Engineering Notes

- **Native interop trade-offs:** Using `DllImport` directly kept the integration lightweight with zero third-party serial protocol libraries, while centralizing vendor error codes in `PD280Functions.HandleError`.
- **Known areas to improve:** Replacing the idle `if (!isSliderRun) continue;` spin loop in `DisplayManager.ExecuteAllFrames` with `ManualResetEventSlim`, and adding defensive input validation before parsing coordinate/size fields.
