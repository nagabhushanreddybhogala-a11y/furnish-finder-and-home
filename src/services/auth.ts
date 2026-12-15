// Mock account service backed by this browser's storage. Replace the bodies with calls to
// the real backend; the function signatures are what the rest of the app depends on.
export interface User {
  name: string;
  email: string;
  phone: string;
}

interface StoredAccount extends User {
  passwordHash: string;
}

const ACCOUNTS_KEY = "furnishfusion.accounts.v1";
const SESSION_KEY = "furnishfusion.session.v1";

async function hashPassword(password: string): Promise<string> {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function readAccounts(): StoredAccount[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toUser(account: StoredAccount): User {
  return { name: account.name, email: account.email, phone: account.phone };
}

function saveSession(user: User): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function readSession(): User | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null");
    if (typeof parsed !== "object" || parsed === null) return null;
    const record = parsed as Record<string, unknown>;
    const name = record["name"];
    const email = record["email"];
    const phone = record["phone"];
    if (typeof name !== "string" || typeof email !== "string") return null;
    return { name, email, phone: typeof phone === "string" ? phone : "" };
  } catch {
    return null;
  }
}

export async function registerRequest(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<User> {
  const email = input.email.trim().toLowerCase();
  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) {
    throw new Error("An account with this email already exists. Please sign in instead.");
  }
  const account: StoredAccount = {
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    passwordHash: await hashPassword(input.password),
  };
  writeAccounts([...accounts, account]);
  const user = toUser(account);
  saveSession(user);
  return user;
}

export async function loginRequest(input: { email: string; password: string }): Promise<User> {
  const email = input.email.trim().toLowerCase();
  const account = readAccounts().find((candidate) => candidate.email === email);
  if (!account || account.passwordHash !== (await hashPassword(input.password))) {
    throw new Error("Incorrect email or password.");
  }
  const user = toUser(account);
  saveSession(user);
  return user;
}

export async function updateProfileRequest(
  email: string,
  changes: { name: string; phone: string },
): Promise<User> {
  const accounts = readAccounts();
  const account = accounts.find((candidate) => candidate.email === email);
  if (!account) throw new Error("We could not find your account. Please sign in again.");
  const updated: StoredAccount = { ...account, name: changes.name.trim(), phone: changes.phone.trim() };
  writeAccounts(accounts.map((candidate) => (candidate.email === email ? updated : candidate)));
  const user = toUser(updated);
  saveSession(user);
  return user;
}

export async function logoutRequest(): Promise<void> {
  localStorage.removeItem(SESSION_KEY);
}
