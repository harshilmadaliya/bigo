import Link from "next/link";
import React from "react";


// icons
import { FaLinkedinIn } from "react-icons/fa6";
import { FaXTwitter } from "react-icons/fa6";
import { FaInstagram } from "react-icons/fa6";


const info = [
  { lable: "FAQ", link: "/faq" },
  { lable: "Contact Us", link: "/contect" },
  { lable: "Terms", link: "/terms" },
];

const sociaInfo = [
    { lable: "Linked in", link: "/faq" , icon : <FaLinkedinIn  size={22} color="" />},
    { lable: "X", link: "/contect" , icon :<FaXTwitter size={22}/> },
    { lable: "instagram", link: "/terms" , icon : <FaInstagram size={22}/>
},
]

const Footer = () => {
  return (
    <div className="py-5">
      {/* FAQ , Contact us , Trems */}
      <div className="flex justify-center">
        <div className="p-2 flex list-none">
          {info.map((items, index) => (
            <li className="px-2" key={index}>
              <Link className="px-2" href={items.link}>
                {items.lable}
              </Link>
            </li>
          ))}
        </div>
      </div>

       {/* Social */}
      <div className="flex justify-center">
          <div className="flex p-2 list-none">
            {sociaInfo.map((items , index) => (
                <li className="px-2" key={index}>
                    <Link href={items.link}>{items.icon}</Link>
                </li>
            ))}
          </div>
      </div>

      <hr className="w-1/8 mx-auto my-3"/>
        
        {/* Copy right */}
        <div>
            <div className="flex justify-center ">
                <p>@ 2026 Project Name, inc.All rights reserved</p>
            </div>
        </div>

    </div>
  );
};

export default Footer;
