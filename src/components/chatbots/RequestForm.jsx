"use client"
import { useFormContext } from "react-hook-form"
import { Toaster, toast } from "sonner"
import Button from "@/components/Button"
import sendMessage from "@/components/contact/sendMessage"
import { chatbots, helpOptions } from "./content"
import { NOT_SURE } from "./RequestProvider"

const fieldClass = "w-full min-h-11 p-2.5 rounded-lg border border-accent/30 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"

const Field = ({name, label, children}) => {
    const { formState: { errors } } = useFormContext()

    return (
        <div className="space-y-1.5">
            <label htmlFor={`request-${name}`} className="block font-medium">{label}</label>
            {children}
            {errors[name] && <p id={`request-${name}-error`} role="alert" className="text-sm text-accent">{errors[name].message}</p>}
        </div>
    )
}

const RequestForm = () => {
    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useFormContext()

    const field = (name, rules) => ({
        id: `request-${name}`,
        className: fieldClass,
        "aria-invalid": Boolean(errors[name]),
        "aria-describedby": errors[name] ? `request-${name}-error` : undefined,
        ...register(name, rules),
    })

    const onSubmit = async ({help, chatbot, name, email, details}) => {
        const toastId = toast.loading("Sending your request...")
        try {
            await sendMessage({
                name,
                email,
                message: `Chatbot request\nHelp: ${help}\nChatbot: ${chatbot}\n\n${details}`,
            })
            toast.success("Request sent. I'll reply by email.", {id: toastId})
            reset()
        } catch {
            toast.error("Your request wasn't sent. Try again in a few seconds, or message me on LinkedIn.", {id: toastId})
        }
    }

    return (
        <>
            <Toaster richColors={true} />
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 [color-scheme:dark]">
                <fieldset className="space-y-1">
                    <legend className="font-medium">What do you need?</legend>
                    {helpOptions.map(({value, label}) => (
                        <label key={value} className="flex items-center gap-3 min-h-11 cursor-pointer">
                            <input type="radio" value={value} {...register("help")} className="w-5 h-5 shrink-0 accent-[rgb(var(--accent))]" />
                            {label}
                        </label>
                    ))}
                </fieldset>

                <Field name="chatbot" label="Which chatbot?">
                    <select {...field("chatbot")}>
                        <option value={NOT_SURE}>Not sure yet</option>
                        {chatbots.map(({id, name}) => <option key={id} value={name}>{name}</option>)}
                    </select>
                </Field>

                <div className="grid sm:grid-cols-2 gap-5">
                    <Field name="name" label="Name">
                        <input type="text" autoComplete="name" {...field("name", {required: "Enter your name."})} />
                    </Field>
                    <Field name="email" label="Email">
                        <input type="email" autoComplete="email" {...field("email", {required: "Enter your email so I can reply."})} />
                    </Field>
                </div>

                <Field name="details" label="What should it help your visitors do?">
                    <textarea rows={5} {...field("details", {
                        required: "Describe what the chatbot should help with.",
                        maxLength: {value: 1000, message: "Keep this under 1,000 characters."},
                    })} />
                </Field>

                <Button as="button" type="submit" disabled={isSubmitting} className="disabled:opacity-60">Send request</Button>
            </form>
        </>
    )
}

export default RequestForm
