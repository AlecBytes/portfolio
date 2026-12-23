// The heading of every page except Home. children sit under the title.
const PageTitle = ({title, children}) => {
    return (
        <header className="page-title home-container">
            <div className="home-hero-copy">
                <h1 className="home-title font-bold tracking-tight">{title}</h1>
                {children}
            </div>
        </header>
    )
}

export default PageTitle
