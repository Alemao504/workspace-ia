export type PasswordStrengthLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface PasswordStrength {
  level: PasswordStrengthLevel;
  label: string;
  color: string;
  bgColor: string;
  percent: number;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password || password.length === 0) {
    return { level: 0, label: "", color: "", bgColor: "", percent: 0 };
  }

  const hasMinLength = password.length >= 6;
  const hasLongLength = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  if (!hasMinLength) {
    return {
      level: 1,
      label: "Muito fraca",
      color: "text-red-500",
      bgColor: "bg-red-500",
      percent: 20,
    };
  }
  if (hasMinLength && !hasNumber) {
    return {
      level: 2,
      label: "Fraca",
      color: "text-orange-500",
      bgColor: "bg-orange-500",
      percent: 40,
    };
  }
  if (hasMinLength && hasNumber && !hasLongLength) {
    return {
      level: 3,
      label: "Regular",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500",
      percent: 60,
    };
  }
  if (hasLongLength && hasNumber && hasUppercase && !hasSpecial) {
    return {
      level: 4,
      label: "Boa",
      color: "text-lime-500",
      bgColor: "bg-lime-500",
      percent: 80,
    };
  }
  if (hasLongLength && hasNumber && hasUppercase && hasSpecial) {
    return {
      level: 5,
      label: "Excelente",
      color: "text-emerald-500",
      bgColor: "bg-emerald-500",
      percent: 100,
    };
  }

  return {
    level: 2,
    label: "Fraca",
    color: "text-orange-500",
    bgColor: "bg-orange-500",
    percent: 40,
  };
}
