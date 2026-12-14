import { Utilisateur } from "@prisma/client";

export interface UserDTO {
  id: number;
  pseudo: string;
  email: string;
  date_creation: string;
}

export function toUserDTO(user: Utilisateur): UserDTO {
  return {
    id: user.id,
    pseudo: user.pseudo,
    email: user.email,
    date_creation: user.date_creation.toISOString(),
  };
}