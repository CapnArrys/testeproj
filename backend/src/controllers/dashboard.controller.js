import { store } from '../data/store.js';

function getComputedStatus(charge) {
  if (charge.status === 'paid') return 'paid';

  const due = new Date(`${charge.dueDate}T23:59:59`);
  const now = new Date();

  if (charge.status === 'pending' && due < now) {
    return 'overdue';
  }

  return 'pending';
}

export async function getSummary(req, res) {
  const myCharges = store.charges.filter((item) => item.userId === req.user.sub);

  const totalReceived = myCharges
    .filter((item) => item.status === 'paid')
    .reduce((acc, item) => acc + item.amount, 0);

  const totalPending = myCharges
    .filter((item) => getComputedStatus(item) === 'pending')
    .reduce((acc, item) => acc + item.amount, 0);

  const overdue = myCharges.filter((item) => getComputedStatus(item) === 'overdue').length;
  const customers = new Set(myCharges.map((item) => item.customerName)).size;

  return res.json({
    totalReceived,
    totalPending,
    overdue,
    customers,
    totalCharges: myCharges.length
  });
}