import React from 'react'

export const StatCardsSkeleton = () => {
    return (
        <div className="stats-grid">
            {[1, 2, 3, 4].map((item) => (
                <div key={item} className="skeleton-card">
                    <div className="skeleton-box skeleton-icon" />
                    <div className="skeleton-box mb-2" style={{ width: '60%', height: '14px' }} />
                    <div className="skeleton-box my-2" style={{ width: '45%', height: '32px', borderRadius: '8px' }} />
                    <div className="skeleton-box" style={{ width: '80%', height: '12px' }} />
                </div>
            ))}
        </div>
    )
}

export const FlightWiseTableSkeleton = () => {
    return (
        <div className="p-3">
            {[1, 2, 3, 4, 5].map((row) => (
                <div key={row} className="d-flex align-items-center justify-content-between py-2 border-bottom" style={{ gap: '12px' }}>
                    <div className="skeleton-box" style={{ width: '40px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '80px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '70px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '90px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '60px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '60px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '120px', height: '22px', borderRadius: '12px' }} />
                    <div className="skeleton-box" style={{ width: '120px', height: '22px', borderRadius: '12px' }} />
                    <div className="skeleton-box" style={{ width: '60px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '50px', height: '20px' }} />
                </div>
            ))}
        </div>
    )
}

export const HostDetailsSkeleton = () => {
    return (
        <div className="d-flex flex-column" style={{ gap: '14px' }}>
            {[1, 2].map((item) => (
                <div key={item} className="skeleton-host-card">
                    <div className="p-3 d-flex justify-content-between align-items-center" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <div className="d-flex align-items-center" style={{ gap: '10px' }}>
                            <div className="skeleton-box" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
                            <div>
                                <div className="skeleton-box mb-1" style={{ width: '100px', height: '16px' }} />
                                <div className="skeleton-box" style={{ width: '140px', height: '12px' }} />
                            </div>
                        </div>
                        <div className="d-flex align-items-center" style={{ gap: '8px' }}>
                            <div className="skeleton-box" style={{ width: '75px', height: '24px', borderRadius: '12px' }} />
                            <div className="skeleton-box" style={{ width: '75px', height: '24px', borderRadius: '12px' }} />
                            <div className="skeleton-box" style={{ width: '65px', height: '24px', borderRadius: '12px' }} />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export const HostUserListSkeleton = () => {
    return (
        <div className="p-3">
            {[1, 2, 3, 4, 5].map((row) => (
                <div key={row} className="d-flex align-items-center justify-content-between py-2 border-bottom">
                    <div className="skeleton-box" style={{ width: '40px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '220px', height: '20px' }} />
                    <div className="skeleton-box" style={{ width: '90px', height: '28px', borderRadius: '6px' }} />
                </div>
            ))}
        </div>
    )
}
