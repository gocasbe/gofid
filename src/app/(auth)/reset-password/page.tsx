

import { Suspense } from "react";
import ResetPasswordComponent from "./ResetPasswordComponent";

export default function Page() {
  return (
    <Suspense >
      <ResetPasswordComponent />
    </Suspense>
  );
}