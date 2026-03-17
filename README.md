# TipJar 🪙

TipJar is a clean, native mobile application built with React Native and Expo that simplifies sending and receiving tips(tokens) on the Solana blockchain. With an intuitive interface, TipJar allows users to quickly scan QR codes, view their tip history, and manage their Solana portfolio on the go.

## Features ✨
- **Seamless Tipping**: Send SOL or other tokens seamlessly to any Solana wallet address.
- **Integrated QR Scanner**: Instantly scan recipient QR codes to populate addresses without the hassle of copying and pasting.
- **My QR Code**: Generate and display your own wallet address QR code to easily receive tips.
- **Portfolio Tracking**: View your current SOL balance directly from the home screen.
- **Activity History**: Keep track of your past sent and received tips safely.
- **Seeker Badge Integration**: Automatically detects special ecosystem tokens (SGT) to display your "Seeker" status.
- **Solana Mobile Wallet Adapter**: Securely connect to compatible Solana wallets natively.

## Testing the App 📱
You can test the latest debug build of TipJar directly on your Android device.

👉 **[Download APK for Testing](https://drive.google.com/file/d/1gXLg3dMJ9dp0MkbyQ6P-Ep6mMHU1iFHW/view?usp=sharing)**

*Note: You may need to enable "Install from Unknown Sources" on your device to install this APK.*

## Tech Stack 🛠️
- **Framework**: [React Native](https://reactnative.dev/) / [Expo](https://expo.dev/)
- **Blockchain**: [Solana Web3.js](https://solana-labs.github.io/solana-web3.js/)
- **Wallet Connection**: [@solana-mobile/mobile-wallet-adapter-protocol](https://github.com/solana-mobile/mobile-wallet-adapter)
- **UI & Icons**: Vanilla React Native + Expo Vector Icons

## Getting Started 🚀

### Prerequisites
- Node.js (v18 or newer recommended)
- an Android/iOS emulator or a physical device
- A Solana Mobile Wallet (like Phantom or Solflare) installed on your testing device

### Installation
1. Clone the repository and navigate to the project directory:
   ```bash
   cd TipJar
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo development server:
   ```bash
   npm start
   ```

### Running on Device
- **Android**: Run `npm run android` or scan the QR code from the Expo terminal using the Expo Go app.
- **iOS**: Run `npm run ios` or use the Expo Go app on your iPhone.

## License 📜
This project is private and intended for internal testing and development.
