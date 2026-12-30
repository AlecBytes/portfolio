"use client"
import { useRef } from "react"
import OfficePanel from "./OfficePanel"
import { useOffice } from "./OfficeProvider"

// Names from scene/holidays/index.js.
const HOLIDAYS = [
    { name: null, label: "None" },
    { name: "christmas", label: "Christmas" },
    { name: "new-years-eve", label: "New Year's Eve" },
    { name: "new-years-day", label: "New Year's Day" },
]

const HolidayPanel = ({holiday, onPick, onClose}) => {
    const pickedRef = useRef(null)

    return (
        <OfficePanel
            label="Holiday"
            closeLabel="Close the holiday panel"
            className="office-holiday"
            focusRef={pickedRef}
            onClose={onClose}
            title={<span className="block text-xl font-semibold leading-tight">Holiday</span>}
            note="Resets when you reload the page"
        >
            <div className="flex flex-wrap gap-1.5">
                {HOLIDAYS.map(({name, label}) => (
                    <button
                        key={label}
                        ref={name === holiday ? pickedRef : undefined}
                        type="button"
                        aria-pressed={name === holiday}
                        onClick={() => onPick(name)}
                        className="office-chip"
                    >
                        {label}
                    </button>
                ))}
            </div>
        </OfficePanel>
    )
}

// Decorates the room for a holiday, or takes the decorations away.
const OfficeHoliday = () => {
    const { status, panel, closePanel, holiday, pickHoliday } = useOffice()

    return panel === "holiday" && status === "ready" && <HolidayPanel holiday={holiday} onPick={pickHoliday} onClose={closePanel} />
}

export default OfficeHoliday
