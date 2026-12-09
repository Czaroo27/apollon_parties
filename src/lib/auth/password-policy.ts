export function isStrongPassword(password: string): boolean {
  if (password.length < 10) {
    return false;
  }

  const checks = [
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ];

  return checks.every(Boolean);
}
