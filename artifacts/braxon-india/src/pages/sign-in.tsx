import { SignIn } from "@clerk/react";

export default function SignInPage() {
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
      <SignIn
        routing="path"
        path={`${basePath}/sign-in`}
        signUpUrl={`${basePath}/sign-up`}
        appearance={{
          elements: {
            formButtonPrimary: "bg-black text-white",
            card: "!shadow-xl !rounded-2xl !bg-gray-100",
            socialButtonsBlockButton:
              "!border !border-gray-300 !text-black !bg-white !hover:bg-gray-50",
          },
        }}
      />
    </div>
  );
}
