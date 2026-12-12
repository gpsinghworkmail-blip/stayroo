import { Suspense } from "react";
import { LoginForm } from "./LoginForm";
export const metadata = { title: "Sign in" };
export default function Login() { return <Suspense><LoginForm /></Suspense>; }
