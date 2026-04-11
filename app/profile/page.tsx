'use client'
import {  codeForcesUserSubmission } from '@/types/CodeForcesProblemSetType';
import axios from 'axios';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import React, { useEffect, useState } from 'react'

const page = () => {
  const {data  : session , status}  =  useSession()

  // const handleClicked = async (e:any) =>{
  //   const response = await axios.post(`/api/plateform/codeforces` , {
  //     rating : 900,
  //     handle : 'Harshil_Madaliya'
  //   })
  //   console.log("resopnse : " + response.data.problemSet[0])
  //   setProblemSet(response.data.problemSet)
  // }


  if(status == "loading"){
    return <div>Loding...</div>
  }

  if(!session){
    redirect('/login')
  }
  if(status == "authenticated"){
    redirect(`/profile/${(session.user as User).userId}`)
  }
  
  return (
    <div>
      
    </div>
  )
}

export default page