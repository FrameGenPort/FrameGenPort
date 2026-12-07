# Third-Party Notices & Attributions

## Integrated Engine & Feature Attribution
- **Veyra-NRVideo Engine (`third_party/veyra/`)** — **GPL-3.0-only** (https://github.com/Likely7/Veyra-NRVideo): FRAMEPORT integrates the Veyra-NRVideo v2.2.4 real-time DirectX 12 capture, frame pacing, FidelityFX Optical Flow (`FlowRefine`/`FlowSubpixel`/`AmdFlowPyramid`), FSR 4 ML / FSR 3.1 / AMD FRC Frame Generation, Super Resolution, Denoise, and Color/HDR processing engine behind FRAMEPORT's own QML UI and branding.
- **AMD FidelityFX 1.x Optical Flow SDK (`third_party/ffx_opticalflow_dx12/`)** — **MIT License**: Pre-built / locally compiled DX12 optical flow shader library used by the integrated Veyra motion-estimation backend.

## Corresponding Source Offer (GPL-3.0 / AGPL-3.0)
- Complete corresponding machine-readable source code for FRAMEPORT (`GPL-3.0-only`), the isolated `src/sources/chiaki_ps5/` module (`AGPL-3.0-or-later`), and the bundled FFmpeg / Qt 6.8 libraries is included with the source repository and available on written request for any redistributed binary build.

## Core & Media Libraries
- **Qt 6.8 (QtBase, QtDeclarative, QtShaderTools)** — LGPL-3.0 / GPL-3.0
- **FFmpeg** (`libavcodec`, `libavformat`, `libavfilter`, `libswresample`, `libswscale`, `AMF`, `dav1d`) — GPL-3.0 (compiled with GPL/version3)
- **OpenSSL** — Apache-2.0 License
- **Microsoft DirectX-Headers** — MIT License
- **spdlog** — MIT License
- **nlohmann/json** — MIT License
- **stb** (`stb_image`, `stb_image_write`) — MIT / Public Domain
- **GoogleTest** — BSD-3-Clause License

## AMD Runtime & SDK Interfaces
- **AMD FidelityFX™ SDK v2.4.0 (`third_party/FidelityFX-SDK`)** — `ffx-api` headers (`api/include/`, `upscalers/include/`, `framegeneration/include/`) are licensed under the **MIT License**; signed prebuilt DX12 runtime binaries (`amd_fidelityfx_loader_dx12.dll`, `amd_fidelityfx_upscaler_dx12.dll`, `amd_fidelityfx_framegeneration_dx12.dll`) are redistributed in binary form only per the **AMD FidelityFX SDK Binary Redistribution License** (`third_party/FidelityFX-SDK/docs/license.md`: no reverse engineering, decompilation, or disassembly).
- **AMD ADLX v1.5 (`third_party/ADLX`, `amdadlx64.dll`)** — MIT License headers & dynamic interface to the installed AMD Adrenalin driver (`IADLX3DAntiLag`, `IADLXPerformanceMonitoringServices`).
- **AMD AMF (`amfrt64.dll`)** — MIT License headers via FFmpeg AMF / dynamic driver runtime
- **DirectML (`DirectML.dll`) & Microsoft.ML.OnnxRuntime.DirectML (`1.24.4`, `onnxruntime.dll`, `onnxruntime_providers_shared.dll`)** — MIT License runtime & interface for user-supplied open ONNX models (no proprietary weights bundled)

## Chiaki-Based PlayStation 5 Remote Play Module
- **Chiaki-NG / Chiaki protocol module** (`src/sources/chiaki_ps5/`): Isolated PS5 Remote Play discovery, pairing, session, and controller forwarding module licensed under **AGPL-3.0-or-later** per upstream Chiaki licensing requirements.

## Typography
- **Space Grotesk** — SIL Open Font License 1.1 (OFL-1.1)
- **Inter** — SIL Open Font License 1.1 (OFL-1.1)
- **JetBrains Mono** — SIL Open Font License 1.1 (OFL-1.1)
