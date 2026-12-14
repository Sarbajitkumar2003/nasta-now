
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";

import { auth, db } from "./firebase.js";

// CUSTOMER / VENDOR REGISTRATION
export async function registerUser({
  name,
  email,
  password,
  phone,
  role,
  vendorDetails
}) {
  if (!["customer", "vendor"].includes(role)) {
    throw new Error("Invalid account type.");
  }

  if (role === "vendor") {
    if (
      !vendorDetails?.shopName?.trim() ||
      !vendorDetails?.address?.trim() ||
      !vendorDetails?.category ||
      !vendorDetails?.openingTime ||
      !vendorDetails?.closingTime ||
      !vendorDetails?.location
    ) {
      throw new Error("Please complete all shop details and capture GPS location.");
    }
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const user = credential.user;

  try {
    await updateProfile(user, {
      displayName: name.trim()
    });

    const status = role === "vendor" ? "pending" : "active";

    const profile = {
      uid: user.uid,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      role,
      status,
      createdAt: serverTimestamp()
    };

    const batch = writeBatch(db);

    batch.set(doc(db, "users", user.uid), profile);

    if (role === "vendor") {
      const shop = {
        uid: user.uid,
        ownerName: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        shopName: vendorDetails.shopName.trim(),
        address: vendorDetails.address.trim(),
        category: vendorDetails.category,
        openingTime: vendorDetails.openingTime,
        closingTime: vendorDetails.closingTime,
        location: {
          lat: vendorDetails.location.lat,
          lng: vendorDetails.location.lng
        },
        status: "pending",
        createdAt: serverTimestamp()
      };

      batch.set(doc(db, "vendors", user.uid), shop);
    }

    await batch.commit();

    return {
      user,
      role,
      status
    };

  } catch (error) {
    await signOut(auth);
    throw error;
  }
}

// CUSTOMER / VENDOR LOGIN
export async function loginUser({ email, password, expectedRole }) {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const user = credential.user;

  try {
    const profileRef = doc(db, "users", user.uid);
    const profileSnap = await getDoc(profileRef);

    let profile;

    if (!profileSnap.exists()) {
      if (expectedRole !== "customer") {
        throw new Error(
          "Vendor profile not found. Please contact support."
        );
      }

      profile = {
        uid: user.uid,
        name: user.displayName || email.trim().split("@")[0],
        email: user.email.toLowerCase(),
        phone: "",
        role: "customer",
        status: "active",
        createdAt: serverTimestamp()
      };

      await setDoc(profileRef, profile);
    } else {
      profile = profileSnap.data();
    }

    if (profile.role !== expectedRole) {
      throw new Error("Please use the correct login page.");
    }

    if (
      expectedRole === "vendor" &&
      profile.status !== "approved"
    ) {
      throw new Error(
        profile.status === "rejected"
          ? "Your vendor application was rejected."
          : "Your vendor account is awaiting approval."
      );
    }

    return { user, profile };

  } catch (error) {
    await signOut(auth);
    throw error;
  }
}

// LOGOUT
export async function logoutUser() {
  await signOut(auth);
}

// PASSWORD RESET
export async function resetUserPassword(email) {
  await sendPasswordResetEmail(auth, email.trim());
}
