import { CheckCircle2, XCircle } from "lucide-react";
import { useId } from "react";
import {
  formatarCNPJ,
  formatarCPF,
  validarCNPJ,
  validarCPF,
} from "../utils/validacoes";

interface DocumentInputProps {
  value: string;
  onChange: (value: string) => void;
  tipo: "cpf" | "cnpj";
  label?: string;
  required?: boolean;
  "data-ocid"?: string;
}

export default function DocumentInput({
  value,
  onChange,
  tipo,
  label,
  required,
  "data-ocid": dataOcid,
}: DocumentInputProps) {
  const inputId = useId();
  const rawDigits = value.replace(/\D/g, "");
  const maxLen = tipo === "cpf" ? 11 : 14;
  const isComplete = rawDigits.length === maxLen;
  const isValid = isComplete
    ? tipo === "cpf"
      ? validarCPF(rawDigits)
      : validarCNPJ(rawDigits)
    : null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, maxLen);
    const formatted = tipo === "cpf" ? formatarCPF(raw) : formatarCNPJ(raw);
    onChange(formatted);
  };

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-foreground"
        >
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={handleChange}
          placeholder={tipo === "cpf" ? "000.000.000-00" : "00.000.000/0000-00"}
          className={[
            "w-full px-3 py-2 pr-8 text-sm border rounded-lg bg-background focus:outline-none focus:ring-2 transition-colors",
            isValid === true
              ? "border-success focus:ring-success/30"
              : isValid === false
                ? "border-danger focus:ring-danger/30"
                : "border-border focus:ring-ring/30",
          ].join(" ")}
          data-ocid={dataOcid}
          aria-invalid={isValid === false}
        />
        {isComplete && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
            {isValid ? (
              <CheckCircle2 className="w-4 h-4 text-success" />
            ) : (
              <XCircle className="w-4 h-4 text-danger" />
            )}
          </span>
        )}
      </div>
      {isValid === false && (
        <p className="text-[11px] text-danger">
          {tipo === "cpf" ? "CPF invalido" : "CNPJ invalido"} - verifique os
          digitos
        </p>
      )}
      {isValid === true && (
        <p className="text-[11px] text-success">
          {tipo === "cpf" ? "CPF valido" : "CNPJ valido"} ✓
        </p>
      )}
    </div>
  );
}
