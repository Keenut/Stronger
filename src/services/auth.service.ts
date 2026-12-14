import bcrypt from "bcryptjs";
import { userRepository } from "@/repositories/user.repository";
import { toUserDTO, UserDTO } from "@/dtos/user.dto";
import { signToken } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { LoginInput, RegisterInput } from "@/lib/validators";

export const authService = {
  async register(input: RegisterInput): Promise<{ user: UserDTO; token: string }> {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw new ApiError(409, "Un compte existe déjà avec cette adresse email.");
    }

    const mot_de_passe_hash = await bcrypt.hash(input.mot_de_passe, 10);
    const created = await userRepository.create({
      pseudo: input.pseudo,
      email: input.email,
      mot_de_passe_hash,
    });

    const token = await signToken({
      userId: created.id,
      email: created.email,
      pseudo: created.pseudo,
    });

    return {
      user: toUserDTO(created),
      token,
    };
  },

  async login(input: LoginInput): Promise<{ user: UserDTO; token: string }> {
    const user = await userRepository.findByEmail(input.email);
    if (!user) {
      throw new ApiError(401, "Email ou mot de passe incorrect.");
    }

    const isValid = await bcrypt.compare(
      input.mot_de_passe,
      user.mot_de_passe_hash
    );
    if (!isValid) {
      throw new ApiError(401, "Email ou mot de passe incorrect.");
    }

    const token = await signToken({
      userId: user.id,
      email: user.email,
      pseudo: user.pseudo,
    });

    return {
      user: toUserDTO(user),
      token,
    };
  },

  async getProfile(userId: number): Promise<UserDTO> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, "Utilisateur introuvable.");
    }
    return toUserDTO(user);
  },
};