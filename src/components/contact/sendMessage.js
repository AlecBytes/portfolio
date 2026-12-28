import emailjs from "@emailjs/browser"

// Emails Alec from the browser. Even a local test sends a real email.
const sendMessage = ({name, email, message}) => emailjs.send(
  process.env.NEXT_PUBLIC_SERVICE_ID,
  process.env.NEXT_PUBLIC_TEMPLATE_ID,
  {
    to_name: "AlecBytes",
    from_name: name,
    reply_to: email,
    message,
  },
  {
    publicKey: process.env.NEXT_PUBLIC_PUBLIC_KEY,
    limitRate: {
      throttle: 5000, // can't send more than 1 email per 5 seconds
    },
  }
)

export default sendMessage
