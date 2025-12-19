import React from 'react'
import arkfaLogo from "/img/logos/arkfa-technologies.png"

const Nav = () => {
    return (
        <nav className='w-100 d-flex flex-column align-items-center py-4'>
            {/* Logo Container */}
            <div className='mb-3 position-relative'>
                <img
                    src={arkfaLogo}
                    alt="Arkfa Technologies"
                    style={{
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                        maxWidth: '280px',
                        height: 'auto'
                    }}
                />
            </div>
        </nav>
    )
}

export default Nav