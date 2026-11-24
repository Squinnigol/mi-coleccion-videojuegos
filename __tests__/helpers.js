import { vi } from "vitest";

// Usuarios de prueba (los ids tienen el formato de un ObjectId: 24 caracteres hexadecimales)
export const usuario1 = { _id: "6749c0aaaaaaaaaaaaaaaaaa", role: "user", username: "usuario1" };
export const usuario2 = { _id: "6749c1bbbbbbbbbbbbbbbbbb", role: "user", username: "usuario2" };
export const admin = { _id: "6749c2cccccccccccccccccc", role: "admin", username: "admin" };

/** Un req falso con solo lo que usan los middlewares */
export function mockReq(data = {}) {
  return { headers: {}, ...data };
}

/** Un res falso: status() devuelve el propio res para poder encadenar .json() */
export function mockRes() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  return res;
}

/** Un next falso: vi.fn() recuerda con qué argumentos se le llamó */
export function mockNext() {
  return vi.fn();
}