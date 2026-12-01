export function isPlatformOpen() {
  return process.env.PLATFORM_OPEN !== "false";
}

export function isSignupOpen() {
  return (
    process.env.SIGNUP_OPEN === "true" ||
    process.env.NEXT_PUBLIC_SIGNUP_OPEN === "true"
  );
}
