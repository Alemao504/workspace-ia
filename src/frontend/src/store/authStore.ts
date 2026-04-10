import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "superAdmin" | "admin" | "contador" | "cliente";

export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
}

interface RegisterData {
  name: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  password: string;
  perfil: "contador" | "cliente";
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  twoFactorPending: boolean;
  twoFactorVerified: boolean;
  recoveryEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  verify2FA: (code: string) => Promise<void>;
  setRecoveryEmail: (email: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      twoFactorPending: false,
      twoFactorVerified: false,
      recoveryEmail: null,

      login: async (email: string, password: string) => {
        // Simulate async call
        await new Promise((r) => setTimeout(r, 800));

        if (
          email === "superadmin@contafacil.com.br" &&
          password === "SuperAdmin2026!"
        ) {
          set({
            user: { name: "Paulo", email, role: "superAdmin" },
            isAuthenticated: true,
            twoFactorPending: false,
            twoFactorVerified: true,
          });
          return;
        }

        // Demo credentials for other roles
        const demoUsers: Record<
          string,
          { name: string; role: UserRole; password: string }
        > = {
          "admin@contafacil.com.br": {
            name: "Administrador",
            role: "admin",
            password: "Admin2026!",
          },
          "contador@demo.com.br": {
            name: "Ana Lima",
            role: "contador",
            password: "Conta2026!",
          },
          "cliente@demo.com.br": {
            name: "João Santos",
            role: "cliente",
            password: "Cliente2026!",
          },
        };

        const demo = demoUsers[email];
        if (demo && demo.password === password) {
          set({
            user: { name: demo.name, email, role: demo.role },
            isAuthenticated: false,
            twoFactorPending: true,
            twoFactorVerified: false,
          });
          return;
        }

        // Fallback: accept any valid-looking credentials for demo
        if (email.includes("@") && password.length >= 6) {
          set({
            user: { name: email.split("@")[0], email, role: "contador" },
            isAuthenticated: false,
            twoFactorPending: true,
            twoFactorVerified: false,
          });
          return;
        }

        throw new Error("Credenciais inválidas");
      },

      register: async (data: RegisterData) => {
        await new Promise((r) => setTimeout(r, 1000));
        set({
          user: { name: data.name, email: data.email, role: data.perfil },
          isAuthenticated: false,
          twoFactorPending: true,
          twoFactorVerified: false,
        });
      },

      verify2FA: async (code: string) => {
        await new Promise((r) => setTimeout(r, 600));
        if (code === "000000") {
          throw new Error("Código inválido");
        }
        const { user } = get();
        set({
          isAuthenticated: true,
          twoFactorPending: false,
          twoFactorVerified: true,
          user: user,
        });
      },

      setRecoveryEmail: (email: string) => {
        set({ recoveryEmail: email });
      },

      logout: () => {
        set({
          user: null,
          isAuthenticated: false,
          twoFactorPending: false,
          twoFactorVerified: false,
          recoveryEmail: null,
        });
      },
    }),
    {
      name: "contafacil-auth",
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        twoFactorVerified: state.twoFactorVerified,
      }),
    },
  ),
);
