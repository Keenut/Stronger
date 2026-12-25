import { Utilisateur } from "@prisma/client";

// Ce qu'on envoie au navigateur : jamais mot_de_passe_hash
export interface UserDTO {
  id: number;
  pseudo: string;
  email: string;
}

export function toUserDTO(user: Utilisateur): UserDTO {
  return { id: user.id, pseudo: user.pseudo, email: user.email };
}
