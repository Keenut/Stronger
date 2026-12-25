import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { toUserDTO } from "@/dtos/user.dto";
import { ApiError } from "@/lib/errors";
import { LoginInput, RegisterInput } from "@/lib/validators";

export const authService = {
  async register(input: RegisterInput) {
    const existant = await userRepository.findByEmail(input.email);
    if (existant) {
      throw new ApiError(409, "Un compte existe déjà avec cet email.");
    }

    const user = await userRepository.create({
      pseudo: input.pseudo,
      email: input.email,
      mot_de_passe_hash: await bcrypt.hash(input.mot_de_passe, 10),
    });
    return toUserDTO(user);
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);

    // Le même message dans les deux cas, pour ne pas révéler quels emails existent
    if (!user || !(await bcrypt.compare(input.mot_de_passe, user.mot_de_passe_hash))) {
      throw new ApiError(401, "Email ou mot de passe incorrect.");
    }
    return toUserDTO(user);
  },

  async getProfile(userId: number) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "Utilisateur introuvable.");
    }
    return toUserDTO(user);
  },
};
