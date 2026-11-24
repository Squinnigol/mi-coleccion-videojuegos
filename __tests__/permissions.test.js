import { describe, it, expect } from "vitest";
import { Types } from "mongoose";
import { isOwnerOrAdmin } from "../src/utils/permissions.js";
import { usuario1, usuario2, admin } from "./helpers.js";

// Un videojuego cuyo propietario es usuario1 (en la base de datos el propietario es un ObjectId)
const usuario1Id = new Types.ObjectId(usuario1._id);

describe("isOwnerOrAdmin", () => {
  it("el propietario puede", () => {
    expect(isOwnerOrAdmin(usuario1, usuario1Id)).toBe(true);
  });

  it("otro usuario no puede", () => {
    expect(isOwnerOrAdmin(usuario2, usuario1Id)).toBe(false);
  });

  it("un admin puede aunque no sea el propietario", () => {
    expect(isOwnerOrAdmin(admin, usuario1Id)).toBe(true);
  });

  it("funciona también si el id del propietario llega como string", () => {
    expect(isOwnerOrAdmin(usuario1, usuario1._id)).toBe(true);
    expect(isOwnerOrAdmin(usuario2, usuario1._id)).toBe(false);
  });
});