export default function TestPage() {
    return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
            <h1 style={{ fontSize: '32px', color: '#0D2560' }}>✅ Compliance Pro - Test Page</h1>
            <p style={{ fontSize: '18px', color: '#666', marginTop: '16px' }}>
                Si ves este mensaje, Next.js está funcionando correctamente.
            </p>
            <p style={{ fontSize: '14px', color: '#999', marginTop: '8px' }}>
                Timestamp: {new Date().toISOString()}
            </p>
        </div>
    );
}
