export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-14 space-y-6">
      <h1 className="font-editorial text-4xl font-medium text-[#2D0A10]">Privacy Policy</h1>
      <p className="text-sm text-[#6B5345] leading-relaxed">
        Phanoré Paris respects your privacy. Customer account records, saved shipping addresses, and order details are stored securely in encrypted PostgreSQL storage exclusively to fulfill orders, verify PayU payments, and deliver concierge support.
      </p>
      <p className="text-sm text-[#6B5345] leading-relaxed">
        We never sell personal data to third parties. Payment card and UPI details are processed directly by PayU under PCI-DSS security standards.
      </p>
    </div>
  );
}
