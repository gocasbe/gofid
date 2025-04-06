"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import {GofidLogoLongLigth} from "./Gofid-logo";

const Footer = () => {
  return (
    <footer className="bg-gray-100 py-10">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-start gap-8 px-6 md:px-12">
        {/* Logo and Description */}
        <div className="flex flex-col items-start">
          <Link href="/" className="flex items-center space-x-2 group">
            {/* <div className="w-8 h-8 bg-blue-500 rounded-full group-hover:bg-blue-400 transition-all duration-300 flex items-center justify-center">
              <span className="text-white font-bold text-sm">GF</span>
            </div>
            <span className="text-xl font-bold text-gray-900/80 group-hover:text-blue-400 transition">
              GoFid
            </span> */}
            <GofidLogoLongLigth width={150} height={50} />
          </Link>

          <p className="text-gray-700 max-w-md mt-4 font-medium">
            Empowering your financial journey with innovative solutions.
          </p>
        </div>

        {/* Useful Links */}
        <div className="flex flex-col">
          <h3 className="text-xl font-semibold mb-4 text-primary">
            Liens Utiles
          </h3>
          <ul className="space-y-2">
            <li>
              <Link
                href="/about-us"
                className="text-gray-700 hover:text-primary"
              >
                Fonctionalites
              </Link>
            </li>
            <li>
              <Link
                href="/services"
                className="text-gray-700 hover:text-primary"
              >
                Solution
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-gray-700 hover:text-primary"
              >
                Tarifs
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-gray-700 hover:text-primary"
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="text-gray-700 hover:text-primary"
              >
                Voir Demo
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Information */}
        <div className="flex flex-col">
          <h3 className="text-xl font-semibold mb-4 text-primary">
            Contact Us
          </h3>
          <div className="space-y-2">
            <div className="text-gray-700 flex items-center">
              <Image
                src="/images/mail.svg"
                alt="Email"
                width={20}
                height={20}
              />
              <a
                href="mailto:contact@gofid.com"
                className="ml-2 hover:text-primary"
              >
                contact@gofid.com
              </a>
            </div>
            <div className="text-gray-700 flex items-center">
              <Image
                src="/images/phone.svg"
                alt="Phone"
                width={20}
                height={20}
              />
              <span className="ml-2">+1 234 567 890</span>
            </div>
            <div className="text-gray-700 flex items-center">
              <Image
                src="/images/linkedin.svg"
                alt="LinkedIn"
                width={20}
                height={20}
              />
              <a
                href="https://linkedin.com/company/gofid"
                className="ml-2 hover:text-primary"
              >
                Gofid
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
