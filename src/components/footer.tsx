import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaLinkedin } from "react-icons/fa6";
import { SiInstagram, SiX } from "react-icons/si";
import { Brand } from "@/components/brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main container-wide">
        <div className="footer-brand-col">
          <Brand inverse />
          <p>Good learning starts with the right person. Find a mentor who sees your potential — and helps you turn it into progress.</p>
          <div className="footer-socials">
            <a href="https://www.facebook.com/" aria-label="Facebook" target="_blank" rel="noreferrer">f</a>
            <a href="https://www.instagram.com/" aria-label="Instagram" target="_blank" rel="noreferrer"><SiInstagram size={16} /></a>
            <a href="https://x.com/" aria-label="X" target="_blank" rel="noreferrer" className="x-social"><SiX size={15} /></a>
            <a href="https://www.linkedin.com/" aria-label="LinkedIn" target="_blank" rel="noreferrer"><FaLinkedin size={16} /></a>
          </div>
        </div>
        <div className="footer-link-col"><h4>Explore</h4><Link href="/tuitions">Find tuition</Link><Link href="/pricing">Plans & pricing</Link><Link href="/how-it-works">How it works</Link><Link href="/sign-up">Become a tutor</Link></div>
        <div className="footer-link-col"><h4>For the community</h4><Link href="/sign-up">Create an account</Link><Link href="/sign-in">Member sign in</Link><Link href="/dashboard/profile">Your profile</Link><a href="mailto:hello@mentorlagbe.com">Help center</a></div>
        <div className="footer-contact-col"><h4>Let’s connect</h4><a href="mailto:hello@mentorlagbe.com"><Mail size={16} /> hello@mentorlagbe.com</a><a href="tel:+8801700000000"><Phone size={16} /> +880 1700-000000</a><span><MapPin size={16} /> Dhaka, Bangladesh</span><div className="footer-note">Thoughtful mentoring, closer to home.</div></div>
      </div>
      <div className="footer-bottom container-wide"><span>© {new Date().getFullYear()} MentorLagbe. Built for better learning.</span><div><a href="mailto:hello@mentorlagbe.com">Contact</a><a href="#top">Back to top</a><span>Made with care <b>♥</b></span></div></div>
    </footer>
  );
}
