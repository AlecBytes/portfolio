"use client"
import { useOffice } from "./OfficeProvider"
import { roomObjects } from "./content"

// Keyboard and screen reader access to the objects in the room. Visible on focus.
const OfficeObjects = () => {
    const { engine, status, select } = useOffice()

    return (
        <ul aria-label="Objects in the room" className="office-objects custom-bg project-card">
            {roomObjects.map(({id, label, isAction}) => (
                <li key={id}>
                    <button
                        type="button"
                        disabled={isAction && status !== "ready"}
                        onClick={() => isAction ? engine.activate(id) : select(id)}
                    >
                        {label}
                    </button>
                </li>
            ))}
        </ul>
    )
}

export default OfficeObjects
