
import { db } from "./firebase.js";
import { doc, setDoc, getDoc } from "firebase/firestore";

async function testFirestore() {
  try {
    const testRef = doc(db, "_connection_test", "probe");

    await setDoc(testRef, {
      message: "NASTA NOW Firebase Connected",
      status: "SUCCESS",
      createdAt: new Date().toISOString()
    });

    console.log("FIRESTORE WRITE SUCCESSFUL");

    const result = await getDoc(testRef);

    console.log("FIRESTORE READ SUCCESSFUL");
    console.log("Document data:", result.data());

  } catch (error) {
    console.error(
      "FIRESTORE TEST FAILED:",
      error.code,
      error.message
    );
  }
}

testFirestore();
