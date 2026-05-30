# 💳 Nexus Pass: Digital Registration System

Nexus Pass is a next-generation, highly interactive digital credential and registration platform. Designed with a premium "glassmorphism" aesthetic, it allows users to register for an event and instantly receive a dynamic, 3D holographic digital pass.

This project was built to demonstrate advanced frontend UI/UX capabilities using strictly **Vanilla HTML, CSS, and JavaScript** without any external libraries.

## ✨ Features

- **Live 3D Holographic Pass**: The generated digital ticket is a true 3D object in the DOM. Hovering over the card tilts it dynamically on the X and Y axes, complete with a realistic holographic glare overlay.
- **Flippable Card UI**: Users can flip the digital pass 180 degrees in 3D space to view the back of the card, which features a generated QR code and event terms.
- **Profile Avatar System**: Registrants can select a custom emoji avatar that updates in real-time on their digital pass.
- **Dynamic Procedural Barcodes**: The barcode on the pass is not a static image. It is procedurally generated using a custom JavaScript hashing algorithm based on the registrant's name.
- **NFC Scanner Simulation**: Simulates a physical NFC hardware tap. Clicking a registrant triggers a modal that verifies the pass.
- **Web Audio API Synthesizer**: Features custom, synthesized sound effects built entirely in JavaScript (no MP3 files needed). A high-tech chord plays for "Access Granted", and a harsh low-frequency buzzer plays for "Access Denied".
- **Real-Time Analytics Dashboard**: Live counters for total passes, specific roles, and database sync status.
- **Role-Based Access Control**: Selecting different roles (Developer, VIP, Student, etc.) dynamically changes the pass's accent colors and access levels. Selecting the "Revoked" role simulates a disabled pass and triggers the "Access Denied" alarms.

## 📂 Project Structure

This entire system is engineered to run seamlessly across just three core files. This keeps the application incredibly lightweight and easy to maintain.

```text
nexus-pass/
├── index.html   # The main application layout, forms, and UI structure.
├── style.css    # Advanced styling, glassmorphism, animations, and 3D perspectives.
└── script.js    # Core logic, DOM manipulation, Web Audio SFX, and mock AWS integration.
```

## ☁️ AWS Deployment

This frontend is designed to be completely serverless. To deploy this to the web (e.g., via AWS S3 static hosting, CloudFront, or AWS Amplify), you **only need to upload the 3 core files** (`index.html`, `style.css`, `script.js`). 

Because there are no heavy `node_modules`, build steps, or external dependencies like React or Tailwind, deployment is instantaneous and the application loads blazing fast in the browser. The frontend contains asynchronous hooks (`fetch()` calls) ready to integrate with AWS Lambda endpoints for database storage.
