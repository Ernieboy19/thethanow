// frontend/verify.js
import axios from 'axios';
import { io } from 'socket.io-client';

const API_URL = 'http://localhost:5000/api';
const SOCKET_URL = 'http://localhost:5000';

async function runVerification() {
  console.log("=== Starting Manual Verification Simulation ===\n");

  try {
    // 1. Register User A (English)
    console.log("1. Registering User A...");
    const resA = await axios.post(`${API_URL}/auth/register`, {
      fullName: "English User",
      username: "enguser" + Date.now(),
      password: "password123"
    });
    const tokenA = resA.data.token;
    const idA = resA.data.user.id;
    console.log("   User A registered successfully.");

    // Update Profile User A
    await axios.put(`${API_URL}/auth/profile`, {
      preferredLanguage: "en"
    }, { headers: { Authorization: `Bearer ${tokenA}` } });
    console.log("   User A preferred language set to English (en).");

    // 2. Register User B (isiXhosa)
    console.log("\n2. Registering User B...");
    const resB = await axios.post(`${API_URL}/auth/register`, {
      fullName: "Xhosa User",
      username: "xhuser" + Date.now(),
      password: "password123"
    });
    const tokenB = resB.data.token;
    const idB = resB.data.user.id;
    console.log("   User B registered successfully.");

    // Update Profile User B
    await axios.put(`${API_URL}/auth/profile`, {
      preferredLanguage: "xh"
    }, { headers: { Authorization: `Bearer ${tokenB}` } });
    console.log("   User B preferred language set to isiXhosa (xh).");

    // 3. Initiate Chat Room
    console.log("\n3. Creating chat room between User A and User B...");
    const roomRes = await axios.post(`${API_URL}/chat/rooms`, {
      targetUserId: idB
    }, { headers: { Authorization: `Bearer ${tokenA}` } });
    const roomId = roomRes.data._id;
    console.log("   Room created with ID: " + roomId);

    // 4. Test WebSocket & Translation
    console.log("\n4. Connecting WebSockets...");
    const socketA = io(SOCKET_URL);
    const socketB = io(SOCKET_URL);

    await new Promise(resolve => setTimeout(resolve, 1000)); // wait for connection

    socketA.emit("joinRoom", roomId);
    socketB.emit("joinRoom", roomId);

    console.log("   Sockets joined room.");

    // User B listens for messages
    socketB.on("message", (msg) => {
      console.log("\n✅ [VERIFICATION SUCCESS]");
      console.log("   User B received message:");
      console.log(`   - Sender ID: ${msg.sender._id || msg.sender}`);
      console.log(`   - Original text: "${msg.content}"`);
      console.log(`   - Original language: "${msg.originalLanguage}"`);
      console.log(`   - Translations:`, msg.translations);

      console.log("\n=== Verification Complete ===");
      process.exit(0);
    });

    console.log("\n5. User A sends message: 'Hello, how are you today?'");
    socketA.emit("message", {
      roomId,
      content: "Hello, how are you today?",
      senderId: idA
    });

    // Timeout fallback
    setTimeout(() => {
      console.log("\n❌ [VERIFICATION FAILED] Timeout waiting for message on User B socket.");
      process.exit(1);
    }, 5000);

  } catch (err) {
    console.error("\n❌ [VERIFICATION FAILED] Error:", err.response?.data || err.message);
    process.exit(1);
  }
}

runVerification();
