# AURA

**Autonomous Unified Robotic Actions**

One mobile app for every robotic apprentice on your shop floor. Conversational control, live camera, manual override, and shared session memory across every compatible robot, powered by IBM Granite on watsonx.ai.

![Platform](https://img.shields.io/badge/platform-iOS%20%7C%20Android-4DD0E1?style=for-the-badge)
![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)
![IBM Granite](https://img.shields.io/badge/Reasoning-IBM%20Granite-052FAD?style=for-the-badge&logo=ibm)
![License](https://img.shields.io/badge/license-MIT-34C759?style=for-the-badge)

---

## The idea

Michigan's Tier 3 manufacturing shops are losing senior machinists to retirement faster than they can hire. Every robot vendor ships its own app, its own learning curve, its own integration cost. A foreman cannot juggle four different tablets to run four different machines.

AURA is the one app that pairs with every compatible robotic apprentice. The shop foreman talks, snapshots, jogs, and trains the floor from a phone in their pocket. IBM Granite on watsonx.ai is the reasoning brain that runs underneath every robot the foreman ever adds. The watsonx investment is per shop, not per robot.

---

## Feature highlights

| | |
|---|---|
| ![Chat](https://img.shields.io/badge/-Conversational%20Control-4DD0E1?style=flat-square) | Talk to the shop in plain English. Granite reasons, AURA dispatches, the robot moves and speaks back. |
| ![Camera](https://img.shields.io/badge/-Live%20Camera-34C759?style=flat-square) | Every connected robot exposes a live MJPEG feed. Long press the feed to pin a region and ask Granite about it. |
| ![Vision](https://img.shields.io/badge/-Vision%20Grounded-052FAD?style=flat-square) | "What do you see on the bench?" snapshots the live frame and grounds the answer in the actual image. No hallucinated parts. |
| ![Manual](https://img.shields.io/badge/-Manual%20Override-F5A623?style=flat-square) | Landscape Manual Control screen with iso arm illustration, per joint slider, gripper toggle, Home, and an E stop FAB one tap away on every screen that allows motion. |
| ![Sessions](https://img.shields.io/badge/-Persistent%20Sessions-9AA0A6?style=flat-square) | Every chat per robot is stored and replayable. New operators inherit the institutional knowledge senior machinists built. |
| ![Mode%20Router](https://img.shields.io/badge/-Mode%20Auto%20Router-7C3AED?style=flat-square) | The operator stays in free chat. Saying "give me M6" or "find the defective part" auto switches mode behind the scenes and reverts when done. |
| ![Voice](https://img.shields.io/badge/-Voice%20Input-E5484D?style=flat-square) | Hold the mic, speak the request. Whisper transcribes and drops the text in the composer. |
| ![Fleet](https://img.shields.io/badge/-Fleet%20Ready-4DD0E1?style=flat-square) | Designed for many robots per shop. Each pairs into the same chat, camera surface, manual controls, and session history. |

---

## Architecture

```mermaid
flowchart LR
    subgraph Phone[" AURA mobile app "]
        UI[React Native UI]
        Store[Zustand stores]
        API[fetch client]
    end

    subgraph Robot[" Robot backend (FastAPI) "]
        Routes[/api/command<br/>intent router/]
        Modes[Mode registry<br/>free / defect / toolship]
        Arm[Arm controller<br/>IK + servos]
        Camera[Camera<br/>RTSP read]
    end

    subgraph Cloud[" Reasoning cloud "]
        Granite[IBM Granite<br/>watsonx.ai]
        Claude[Anthropic Claude<br/>vision + fallback]
        Whisper[OpenAI Whisper<br/>voice STT]
    end

    UI --> Store
    Store --> API
    API -- HTTPS --> Routes
    Routes --> Modes
    Modes --> Arm
    Modes --> Camera
    Modes --> Granite
    Modes --> Claude
    API --> Whisper

    classDef phone fill:#1A1D24,stroke:#4DD0E1,color:#E8EAED
    classDef robot fill:#1A1D24,stroke:#34C759,color:#E8EAED
    classDef cloud fill:#1A1D24,stroke:#052FAD,color:#E8EAED
    class Phone phone
    class Robot robot
    class Cloud cloud
```

---

## Screen map

| Screen | Purpose |
|---|---|
| **Home** | Fleet glance + Frankie hero card + Recent activity. |
| **Features** | List of capabilities (Free, Toolship, Defect). Tap into a detail page seeded with a starter chat. |
| **Camera** | Full bleed live feed, floating Recalibrate / Snapshot / Pin controls, E stop FAB. |
| **Sessions** | Per robot chat history, segmented by robot. |
| **Settings** | Operator profile (editable), Pi server URL with live Test button, connected robots, app preferences. |
| **Chat** (pushed) | Conversation surface. Auto growing composer, hold to record mic, expandable camera preview. |
| **Manual Control** (pushed) | Landscape only. 60% live camera + 40% controls (iso arm, joint slider, gripper toggle, Home, E stop). |

---

## Tech stack

```
React Native 0.81  |  Expo SDK 54  |  TypeScript 5.9
@react-navigation v7  |  Zustand 5  |  TanStack Query 5
react-native-svg  |  react-native-webview  |  expo-screen-orientation
expo-av (voice)   |  expo-speech (TTS)    |  AsyncStorage
```

The mobile app is a thin client. All reasoning, vision, and motion lives in the robot backend.

---

## Getting started

```bash
git clone https://github.com/sudarshan-sridhar/aura.git
cd aura
npm install
npm start
```

Scan the QR with **Expo Go (SDK 54)** on Android or iOS. Open Settings inside the app and point `Pi server URL` at your robot backend.

---

## Pair a robot

AURA talks to any robot that exposes the contract documented in the [Frankie reference implementation](https://github.com/sudarshan-sridhar/frankie). The contract is intentionally small:

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | liveness + feature flags |
| GET | `/api/modes` | list available modes |
| POST | `/api/mode/{name}` | switch active mode |
| POST | `/api/command` | dispatch a natural language command |
| GET | `/api/camera/stream` | live MJPEG |
| POST | `/api/jog`, `/api/home`, `/api/gripper/*`, `/api/estop` | manual control |
| POST | `/api/voice` | Whisper STT proxy |
| GET | `/api/chat/sessions`, `/api/chat/{id}` | persistent chat |

Build a backend that satisfies these endpoints and AURA will pair with it. The reference robot, Frankie, runs on a Raspberry Pi 5 with under $1,000 of hardware.

---

## Design constraints

- Dark theme only. Single teal accent (`#4DD0E1`).
- No emoji anywhere.
- All hit targets at least 44pt.
- No em dashes in visible copy.
- Status colors only when they convey real state.

---

## Acknowledgements

Built for HackMI 2026 (Modernizing Michigan Manufacturing track). Powered by IBM watsonx.ai and IBM Granite. Voice transcription via OpenAI Whisper. Vision fallback via Anthropic Claude.

---

## License

MIT
