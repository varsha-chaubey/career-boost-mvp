'use client';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-white py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-sm text-gray-600">
            © {currentYear} All Rights Reserved. Made with <span className="text-red-500">❤</span> by Varsha Chaubey
          </p>
        </div>
      </div>
    </footer>
  );
}
