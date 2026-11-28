"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
export default function PaymentResultPage(){
 const params=useSearchParams();const status=params.get("status");const order=params.get("order");
 const success=status==="success";
 const title=success?"پرداخت با موفقیت تأیید شد":status==="cancelled"?"پرداخت لغو شد":"وضعیت پرداخت تأیید نشد";
 const message=success?"سفارش شما ثبت و پرداخت آن توسط درگاه تأیید شده است.":status==="cancelled"?"پرداخت انجام نشد. سفارش شما برای پیگیری در فروشگاه باقی می‌ماند.":"برای اطمینان از وضعیت تراکنش، با پشتیبانی فروشگاه تماس بگیرید.";
 return <main className="payment-result"><span className="mini-kicker">گل‌نقش · نتیجهٔ تراکنش</span><h1>{title}</h1><p>{message}</p>{order&&<p>شماره سفارش: <b>{order}</b></p>}<Link className="button button-dark" href="/">بازگشت به فروشگاه</Link></main>;
}
