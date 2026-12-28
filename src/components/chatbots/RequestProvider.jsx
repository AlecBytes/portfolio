"use client"
import { FormProvider, useForm } from "react-hook-form"

export const NOT_SURE = "Not sure"

const defaultValues = {help: "Customization", chatbot: NOT_SURE, name: "", email: "", details: ""}

// Holds the request form for the whole page, so links elsewhere can fill it in.
const RequestProvider = ({children}) => {
    const form = useForm({defaultValues})

    return <FormProvider {...form}>{children}</FormProvider>
}

export default RequestProvider
