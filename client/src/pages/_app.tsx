import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { Plus_Jakarta_Sans, Fira_Code } from "next/font/google";
import { store } from "../store/store";
import { Provider, useDispatch } from "react-redux";
import { useEffect } from "react";
import { auth } from "@/firebase/firebase";
import { login, setDbUser, setAuthReady, logout } from "@/Feature/Userslice";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fira-code",
  display: "swap",
});

// Global Axios Interceptor to attach Firebase ID Token
axios.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    try {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    } catch (err) {
      console.error("Error fetching Firebase token:", err);
    }
  }
  return config;
});

function AuthListener() {
  const dispatch = useDispatch();
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (authuser) => {
      if (authuser) {
        dispatch(
          login({
            uid: authuser.uid,
            photo: authuser.photoURL,
            name: authuser.displayName,
            email: authuser.email,
            phoneNumber: authuser.phoneNumber,
          })
        );

        try {
          const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/users/sync`, {
            uid: authuser.uid,
            displayName: authuser.displayName,
            email: authuser.email,
            photoURL: authuser.photoURL,
          });
          dispatch(setDbUser(res.data));
        } catch (err: any) {
          if (err.response?.status === 403) {
            auth.signOut();
            toast.error(err.response.data.error || "Access Denied");
          } else {
            console.error("Global user sync failed:", err);
          }
        } finally {
          dispatch(setAuthReady(true));
        }
      } else {
        dispatch(logout());
        dispatch(setAuthReady(true));
      }
    });
    return () => unsubscribe();
  }, [dispatch]);
  return null;
}

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Provider store={store}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className={`${jakarta.variable} ${firaCode.variable}`} style={{ fontFamily: "var(--font-sans)" }}>
        <AuthListener />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          toastStyle={{ fontFamily: "var(--font-sans)", borderRadius: "12px" }}
        />
        <Component {...pageProps} />
      </div>
    </Provider>
  );
}
