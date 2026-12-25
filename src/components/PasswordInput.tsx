import { useState, type ComponentPropsWithoutRef } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({
  className,
  ...props
}: ComponentPropsWithoutRef<"input">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={"w-full !pr-12 " + (className || "field")}
      />
      <button
        type="button"
        aria-label={
          (visible ? "Hide " : "Show ") +
          (props.name === "confirmPassword"
            ? "password confirmation"
            : "password")
        }
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 px-3 text-slate-600 hover:text-blue-700"
        onClick={() => setVisible(!visible)}
      >
        <Icon size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
