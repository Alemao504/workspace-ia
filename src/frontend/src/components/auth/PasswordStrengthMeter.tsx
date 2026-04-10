import { getPasswordStrength } from "../../utils/password";

interface Props {
  password: string;
}

export function PasswordStrengthMeter({ password }: Props) {
  const strength = getPasswordStrength(password);

  if (!password) return null;

  const segments = [1, 2, 3, 4, 5];

  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {segments.map((seg) => (
          <div
            key={seg}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
              seg <= strength.level ? strength.bgColor : "bg-white/10"
            }`}
          />
        ))}
      </div>
      {strength.label && (
        <p className={`text-xs font-medium ${strength.color}`}>
          Força: {strength.label}
        </p>
      )}
    </div>
  );
}
