

export default function BoxLayout({ children }) {
    return (
        <html lang="en">
            <body className={`${googleSans.variable} antialiased`}>
                { children }
            </body>
        </html>
    );
}
