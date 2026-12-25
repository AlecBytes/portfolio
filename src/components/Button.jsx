import Link from "next/link";

const variants = {
  solid: "bg-primary text-black hover:bg-primary/90",
  outline: "border border-accent bg-background/60 text-accent hover:bg-accent hover:text-black",
};

const Button = ({ href, children, variant = "solid", className = "", as: Component = Link, ...props }) => {
  return (
    <Component
      href={href}
      className={`inline-block px-6 py-3 font-medium rounded-lg transition-colors ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Button;
