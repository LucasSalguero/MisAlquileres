import Cookies from "js-cookie";

const TOKEN_KEY = "rental_manager_token";

export function saveToken(token: string) {
  // En producción, considera usar cookies httpOnly seteadas desde el backend
  Cookies.set(TOKEN_KEY, token, { expires: 7, sameSite: "lax" });
}

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_KEY);
}

export function clearToken() {
  Cookies.remove(TOKEN_KEY);
}
