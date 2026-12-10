import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Doctor, Order, Product, User, Submission, Pharmacy, BloodBank } from '@/lib/models';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    await connectDB();
    const since = new Date(); since.setHours(0,0,0,0);
    const [products, doctors, orders, users, pharmacies, bloodBanks, submissions, reportSubmissions, pharmacyOrderRequests, pendingSubmissions, revenueAgg, pending, processing, shipped, delivered, cancelled, todayOrders, todayRevenueAgg, recentOrders, lowStock, recentUsers, recentPharmacies, recentReports, recentPharmacyOrders, recentSubmissions, byPayment] = await Promise.all([
      Product.countDocuments({}),
      Doctor.countDocuments({ active: true, verified: true }),
      Order.countDocuments({}),
      User.countDocuments({}),
      Pharmacy.countDocuments({ active: { $ne: false } }),
      BloodBank.countDocuments({ active: { $ne: false } }),
      Submission.countDocuments({}),
      Submission.countDocuments({ type: { $in: ['report', 'scan'] } }),
      Submission.countDocuments({ type: 'pharmacy-order' }),
      Submission.countDocuments({ status: 'pending' }),
      Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'processing' }),
      Order.countDocuments({ status: 'shipped' }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' }),
      Order.countDocuments({ createdAt: { $gte: since } }),
      Order.aggregate([{ $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.find({}).sort({ createdAt: -1 }).limit(8).lean(),
      Product.find({ active: true, $or: [{ stock: { $lte: 5 } }] }).sort({ stock: 1 }).limit(6).lean(),
      User.find({}, { password: 0 }).sort({ createdAt: -1 }).limit(6).lean(),
      Pharmacy.find({ active: { $ne: false } }).select('name district area address phone licenseVerified medicines createdAt').sort({ createdAt: -1 }).limit(8).lean(),
      Submission.find({ type: { $in: ['report', 'scan'] } }).sort({ createdAt: -1 }).limit(8).lean(),
      Submission.find({ type: 'pharmacy-order' }).sort({ createdAt: -1 }).limit(8).lean(),
      Submission.find({ type: { $nin: ['report', 'scan', 'pharmacy-order'] } }).sort({ createdAt: -1 }).limit(8).lean(),
      Order.aggregate([{ $group: { _id: '$paymentStatus', count: { $sum: 1 } } }]),
    ]);
    const pay = Object.fromEntries(byPayment.map((p) => [p._id || 'unknown', p.count]));
    return NextResponse.json({
      stats: {
        products, doctors, orders, users, pharmacies, bloodBanks, submissions, reportSubmissions, pharmacyOrderRequests, pendingSubmissions, pending, processing, shipped, delivered, cancelled,
        revenue: revenueAgg[0]?.total || 0,
        todayOrders,
        todayRevenue: todayRevenueAgg[0]?.total || 0,
        paid: pay.paid || 0,
        unpaid: pay.unpaid || 0,
      },
      recentOrders, lowStock, recentUsers, recentPharmacies, recentReports, recentPharmacyOrders, recentSubmissions,
    });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
