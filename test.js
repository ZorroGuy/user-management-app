string button.Digilocker_api(String id)
{
dmp = Map();
dmp.put("From","Deluge Function");
dmp.put("Function Name","Digilocker_api");
dmp.put("Name","Digilocker_api");
try 
{
	bfsi_bridge_domain = zoho.crm.getOrgVariable("BFSIBridgeDomain");
	//------------------------------Code changes by Rajakeerthi-----------------------
	applicants = zoho.crm.getRecordById("Contacts",id);
	info "====applicants" + applicants;
	loan_id = ifnull(ifnull(applicants.getJSON("Account_Name"),Map()).getJSON("id"),"");
	loan_rec = zoho.crm.getRecordById("Accounts",loan_id);
	app_rec_status = ifnull(loan_rec.getJSON("Applicant_Record_Status"),0);
	l_data = Map();
	try 
	{
		appno = 0;
		larec = loan_rec;
		crec = applicants;
		laid = loan_id;
		arecids = ifnull(larec.getJSON("Applicant_Record_ID"),"");
		arecs_out = List();
		new = true;
		if(arecids.toString().len() > 0)
		{
			arids = arecids.toJSONList();
			for each  arid in arids
			{
				if(ifnull(arid.getJSON("app_no"),500) == ifnull(crec.getJSON("Applicant_No_LA"),0))
				{
					new = false;
				}
				appno = if(ifnull(arid.getJSON("app_no"),0) > appno,ifnull(arid.getJSON("app_no"),0),appno);
				arecs_out.add(arid);
			}
			if(new)
			{
				mp = Map();
				mp.put("rid",id);
				mp.put("state","draft");
				mp.put("app_no",if(ifnull(crec.getJSON("Applicant_No_LA"),0) > appno,ifnull(crec.getJSON("Applicant_No_LA"),0),appno) + 1);
				appno = ifnull(mp.getJSON("app_no"),0);
				arecs_out.add(mp);
			}
		}
		else
		{
			if(ifnull(crec.getJSON("Applicant_No_LA"),0) == 0)
			{
				mp = Map();
				mp.put("rid",id);
				mp.put("state","draft");
				mp.put("app_no",ifnull(crec.getJSON("Applicant_No_LA"),0) + 1);
				appno = ifnull(mp.getJSON("app_no"),0);
				arecs_out.add(mp);
			}
		}
		cmp = Map();
		if(ifnull(crec.getJSON("Applicant_No_LA"),0) == 0)
		{
			cmp.put("Applicant_No_LA",appno);
			l_data.put("contact_map",cmp);
			crup = zoho.crm.updateRecord("Contacts",id,cmp);
			l_data.put("contact_upresp_value",crup);
		}
		ump = Map();
		ump.put("Applicant_Record_ID",arecs_out);
		l_data.put("ump_map",ump);
		upresp = zoho.crm.updateRecord("Accounts",laid,ump);
		l_data.put("upresp_value",upresp);
	}
	catch (error)
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",error.toString());
		emp.put("action_performed","Digilocker_api > Records updating.");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
	try 
	{
		email = applicants.get("Phone_Email");
		applicant_type = applicants.get("Applicants_Type");
		app_no = applicants.get("LAN_NO");
		if(applicant_type.equalsIgnoreCase("Applicant"))
		{
			pan = applicants.get("Applicant_PAN_No");
		}
		else if(applicant_type.equalsIgnoreCase("Co-applicant"))
		{
			pan = applicants.get("Co_App_PAN_No");
		}
		else if(applicant_type.equalsIgnoreCase("Guarantor"))
		{
			pan = applicants.get("Guarantor_PAN_No");
		}
		query = "select Digilocker_request_id from Logger where (API='Digilocker API' and ((Digilocker_Email='" + email + "' and Loan_Application_ID=" + loan_id + ") and Type_of_Applicant='" + applicant_type + "') )  order by Created_Time desc limit 0,1";
		queryMap = Map();
		queryMap.put("select_query",query);
		info query;
		resp = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/coql"
			type :POST
			parameters:queryMap.toString()
			connection:"zohocrmall"
		];
		info resp;
		if(isNull(resp))
		{
			return "No Digilocker Request found with given selections";
		}
		req_id = resp.get("data").get(0).get("Digilocker_request_id");
		info req_id;
		// 	response = "";
		response1 = Map();
		header_data = Map();
		header_data.put("X-SERVICE-NAME","ZohoCRM");
		//header_data.put("X-SERVICE-ORG","60023672997");
		org_id_val = zoho.crm.getOrgVariable("org_id").toString();
		header_data.put("X-SERVICE-ORG",org_id_val);
		info header_data;
		details = Map();
		details.put("kyc_request_id",req_id);
		//info details;
		execute = Map();
		execute.put("consent_obtained",true);
		execute.put("details",details);
		//info execute;
		lt = List();
		lt.add("execution_path");
		body = Map();
		body.put("data",execute);
		body.put("include",lt);
		info body;
		loggermap = Map();
		loggermap.put("Request_Time",zoho.currenttime);
		response1 = invokeurl
		[
			url :bfsi_bridge_domain + "/v1/features/DIGILOCKER/actions/digilocker_request_status"
			type :POST
			parameters:body.toString()
			headers:header_data
			connection:"bfsibridgeusingoauth"
			content-type:"application/json"
		];
		info response1;
		loggermap.put("Response_Time",zoho.currenttime);
		loggermap.put("Name","Digilocker Status");
		loggermap.put("API","Digilocker Status");
		loggermap.put("Loan_Application",{"id":loan_id});
		loggermap.put("Loan_Application_ID",loan_id);
		// 	loggermap.put("Applicant",{"id":id});
		loggermap.put("Applicant_ID",id.toString());
		loggermap.put("Application_Number",app_no);
		loggermap.put("Response",response1);
		loggermap.put("Digilocker_Email",email);
		loggermap.put("Type_of_Applicant",applicant_type);
		loggermap.put("Applicant_PAN",pan);
		loggermap.put("Applicant_Name",applicants.get("full_name"));
		return_message = "";
		if(response1.get("data").get("execution_status") == "executed")
		{
			response_map_main = response1.get("data").get("execution_path").get(0).get("response").get("response_body").toMap();
			status = response_map_main.get("actions").get(0).get("details");
			info "Status---->" + status;
			info !status.isEmpty();
			// 		status = true;
			if(status != null && status != "" && !status.isEmpty())
			{
				res = response_map_main.get("actions").get(0).get("details").get("aadhaar");
				// 				info res;
				dateval = res.get("dob");
				date_list = dateval.toList("/");
				updateMap = Map();
				gender_val = "";
				if(res.get("gender").equals("F"))
				{
					gender_val = "Female";
				}
				else if(res.get("gender").equals("M"))
				{
					gender_val = "Male";
				}
				else
				{
					gender_val = "Others";
				}
				sysTime = zoho.currenttime;
				formattedDateTime = sysTime.toString("yyyy-MM-dd'T'HH:mm:ss");
				info formattedDateTime;
				updateMap.put("Completed_Time",response_map_main.get("created_at").toString("yyyy-MM-dd'T'HH:mm:ss"));
				//2020-12-09T17:25:24-07:00
				updateMap.put("Name_as_per_Aadhar",res.get("name"));
				//info zoho.crm.updateRecord("Contacts",id,updateMap);
				updateMap.put("Digilocker_Aadhar_Gender",gender_val);
				updateMap.put("Digilocker_Aadhar_Date_of_Birth",date_list.get(2) + "-" + date_list.get(1) + "-" + date_list.get(0));
				updateMap.put("Digilocker_Aadhar_KYC_Address",res.get("current_address"));
				updateMap.put("Aadhar_Number",res.get("id_number").replaceAll("x",""));
				// 			updateMap.put("Address_Line_1",res.get("current_address_details").get("address"));
				//address split
				header_data = Map();
				header_data.put("X-SERVICE-NAME","ZohoCRM");
				//header_data.put("X-SERVICE-ORG","60023672997");
				org_id_val = zoho.crm.getOrgVariable("org_id").toString();
				header_data.put("X-SERVICE-ORG",org_id_val);
				info header_data;
				details = Map();
				details.put("address",res.get("current_address_details").get("address"));
				//info details;
				execute = Map();
				execute.put("consent_obtained",true);
				execute.put("details",details);
				//info execute;
				lt = List();
				lt.add("execution_path");
				body = Map();
				body.put("data",execute);
				body.put("include",lt);
				info body;
				loggermap_split = Map();
				loggermap_split.put("Request_Time",zoho.currenttime);
				response_split = invokeurl
				[
					url :bfsi_bridge_domain + "/v1/features/ADDRESS_SPLIT/actions/execute"
					type :POST
					parameters:body.toString()
					headers:header_data
					connection:"bfsibridgeusingoauth"
					content-type:"application/json"
				];
				info response_split;
				loggermap_split.put("Response_Time",zoho.currenttime);
				loggermap_split.put("Name","Address split");
				loggermap_split.put("API","Address split");
				loggermap_split.put("Loan_Application",{"id":loan_id});
				loggermap_split.put("Loan_Application_ID",loan_id.toString());
				loggermap_split.put("Applicant_ID",id.toString());
				loggermap_split.put("Applicant_Name",applicants.get("full_name"));
				loggermap_split.put("Application_Number",app_no);
				loggermap_split.put("Response",response_split);
				return_message = "";
				if(response_split.get("data").get("execution_status") == "executed")
				{
					result_set = response_split.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
					info result_set;
					addressline1 = "";
					//Sivaranjani -- added the Floor,Building,Complex condition in address line 1 
					if(result_set.get("Floor") != "" && result_set.get("Floor") != null)
					{
						addressline1 = addressline1 + result_set.get("Floor") + " ";
					}
					if(result_set.get("Building") != "" && result_set.get("Building") != null)
					{
						addressline1 = addressline1 + result_set.get("Building") + " ";
					}
					if(result_set.get("Complex") != "" && result_set.get("Complex") != null)
					{
						addressline1 = addressline1 + result_set.get("Complex") + " ";
					}
					if(result_set.get("Street") != "" && result_set.get("Street") != null)
					{
						addressline1 = addressline1 + result_set.get("Street") + " ";
					}
					//Sivaranjani -- commented the locality condition in address line 1 
					//if(result_set.get("locality") != "" && result_set.get("locality") != null)
					//	{
					//	addressline1 = addressline1 + result_set.get("locality") + " ";
					//	}
					if(result_set.get("Untagged") != "" && result_set.get("Untagged") != null)
					{
						addressline1 = addressline1 + result_set.get("Untagged") + " ";
					}
					info addressline1 + "-----------------------";
					updateMap.put("Address_Line_1",addressline1);
					addressline2 = "";
					if(result_set.get("district") != "" && result_set.get("district") != null)
					{
						addressline2 = addressline2 + result_set.get("district") + " ";
					}
					if(res.get("current_address_details").get("district_or_city") != "")
					{
						addressline2 = addressline2 + res.get("current_address_details").get("district_or_city") + " ";
					}
					if(result_set.get("State") != "")
					{
						addressline2 = addressline2 + result_set.get("State") + " ";
					}
					//Sivaranjani -- added the locality condition in address line 2
					if(result_set.get("locality") != "" && result_set.get("locality") != null)
					{
						addressline2 = addressline2 + result_set.get("locality") + " ";
					}
					updateMap.put("Address_Line_2",addressline2);
					updateMap.put("House_Flat_Shop_Unit_No1",result_set.get("House"));
					loggermap_split.put("API_Call_Status","Success");
					info response1.get("data").get("execution_path").get(0).get("time_taken") / 1000;
					loggermap_split.put("Time_Taken",(response_split.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				}
				else
				{
					loggermap_split.put("API_Call_Status","Failed");
				}
				info zoho.crm.createRecord("Logger",loggermap_split);
				// 			updateMap.put("Address_Line_2",res.get("current_address"));
				// 			updateMap.put("House_Flat_Shop_Unit_No1",res.get("current_address_details").get("address"));
				updateMap.put("Area_or_Locality",res.get("current_address_details").get("locality_or_post_office"));
				updateMap.put("City2",res.get("current_address_details").get("district_or_city"));
				pincode = zoho.crm.searchRecords("Branch_Master","(Name:equals:" + res.get("current_address_details").get("pincode") + ")");
				if(pincode.size() > 0)
				{
					updateMap.put("Pincode",pincode.get(0).get("id"));
				}
				updateMap.put("Status","Success");
				updateMap.put("Digilocker",true);
				// CTLZ-29976 - Re initiate digilocker ----- Dev team ----start
				// whenever the status gets success, reinitiate button to be disabled.
				updateMap.put("Is_ReInitiate",false);
				// CTLZ-29976 - Re initiate digilocker ----- Dev team ----end
				info updateMap;
				info zoho.crm.updateRecord("Contacts",id,updateMap);
				header_data = Map();
				header_data.put("X-SERVICE-NAME","ZohoCRM");
				//header_data.put("X-SERVICE-ORG","60023672997");
				org_id_val = zoho.crm.getOrgVariable("org_id").toString();
				header_data.put("X-SERVICE-ORG",org_id_val);
				info header_data;
				details = Map();
				details.put("doc_id",response_map_main.get("actions").get(0).get("execution_request_id"));
				//info details;
				execute = Map();
				execute.put("consent_obtained",true);
				execute.put("details",details);
				//info execute;
				lt = List();
				lt.add("execution_path");
				body = Map();
				body.put("data",execute);
				body.put("include",lt);
				info body;
				// 	loanid = "";
				//get_media api
				loggermap1 = Map();
				loggermap1.put("Request_Time",zoho.currenttime);
				response2 = invokeurl
				[
					url :bfsi_bridge_domain + "/v1/features/DIGILOCKER/actions/get_media"
					type :POST
					parameters:body.toString()
					headers:header_data
					connection:"bfsibridgeusingoauth"
					content-type:"application/json"
				];
				info response2;
				loggermap1.put("Response_Time",zoho.currenttime);
				loggermap1.put("API","Digilocker Report");
				loggermap1.put("Name","Digilocker Report API");
				loggermap1.put("Loan_Application",{"id":loan_id});
				loggermap1.put("Loan_Application_ID",loan_id);
				loggermap1.put("Applicant_ID",id.toString());
				// 			app_no = "";
				loggermap1.put("Application_Number",app_no);
				loggermap1.put("Applicant_Name",applicants.get("full_name"));
				loggermap1.put("Response",response2);
				responsetFile = response2.toFile("API Reponse.json");
				responsetFile.setParamName("file");
				response_file = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/files"
					type :POST
					files:responsetFile
					connection:"zohocrmall"
				];
				info response_file;
				fileid_digio = response_file.get("data").get(0).get("details").get("id");
				info fileid_digio;
				loggermap1.put("API_Response_File",{{"file_id":fileid_digio}});
				if(response2.get("data").get("execution_status") == "executed")
				{
					loggermap1.put("API_Call_Status","Success");
					info response2.get("data").get("execution_path").get(0).get("time_taken") / 1000;
					loggermap1.put("Time_Taken",(response2.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
					image_val = response2.get("data").get("result").get("file").get("content");
					// info image_val;
					image = zoho.encryption.base64DecodeToFile(image_val,"Digilocker_report.zip");
					info image;
					// 					Sivaranjani added for PDF report storage - Digilocker
					// Extract the files from the ZIP
					extracted_files = image.extract();
					info extracted_files;
					info extracted_files.keys();
					// Find the PDF inside the extracted files
					pdf_file = null;
					for each  file_name in extracted_files.keys()
					{
						info file_name;
						if(file_name.toLowerCase().contains(".pdf"))
						{
							pdf_file = extracted_files.get(file_name);
							break;
						}
					}
					// Upload the extracted PDF to Zoho CRM Files
					if(pdf_file != null)
					{
						pdf_file.setParamName("file");
						files_list = List();
						files_list.add(pdf_file);
						response_file = invokeurl
						[
							url :"https://www.zohoapis.in/crm/v8/files"
							type :POST
							files:files_list
							connection:"zohocrmall"
						];
						info response_file;
						if(response_file.get("data") != null)
						{
							fileid = response_file.get("data").get(0).get("details").get("id");
							updateMap = Map();
							updateMap.put("Complete_Aadhar_Report_file",{{"file_id":fileid}});
							update_response = zoho.crm.updateRecord("Contacts",id,updateMap);
							info update_response;
							// Retrieve the updated Contact
							contacts = zoho.crm.getRecordById("Contacts",id);
							info contacts.get("Complete_Aadhar_Report_file");
							// Get the file details
							file_details = contacts.get("Complete_Aadhar_Report_file");
							info file_details;
							if(file_details != null && file_details.size() > 0)
							{
								download_url = file_details.get(0).get("download_Url");
								info download_url;
								if(download_url != null && download_url != "")
								{
									preview_url = "https://crmsandbox.zoho.in" + download_url;
									updateMap = Map();
									updateMap.put("Complete_Aadhar_Report",preview_url);
									info zoho.crm.updateRecord("Contacts",id,updateMap);
								}
								else
								{
									info "Download URL is not available in the file field response.";
								}
							}
							else
							{
								info "Complete_Aadhar_Report_file field is empty.";
							}
						}
					}
					else
					{
						info "No PDF file found inside the ZIP archive.";
					}
					// 					Sivaranjani ended
					// 					Comment started for pdf file storage
					// 					image.setParamName("file");
					// 					response_file = invokeurl
					// 					[
					// 						url :"https://www.zohoapis.in/crm/v8/files"
					// 						type :POST
					// 						files:image
					// 						connection:"zohocrmall"
					// 					];
					// 					fileid = response_file.get("data").get(0).get("details").get("id");
					// 					info fileid;
					// 					updateMap.put("Complete_Aadhar_Report_file",{{"file_id":fileid}});
					// 					info zoho.crm.updateRecord("Contacts",id,updateMap);
					// 					contacts = zoho.crm.getRecordById("Contacts",id);
					// 					updateMap = Map();
					// 					preview_url = "https://crmsandbox.zoho.in" + contacts.get("Complete_Aadhar_Report_file").getJSON("download_Url");
					// 					updateMap.put("Complete_Aadhar_Report",preview_url);
					// 					info zoho.crm.updateRecord("Contacts",id,updateMap);
					// 					Comment ended
					// 					// 				loggermap1.put("Digilocker_Report",{{"file_id":fileid}});
				}
				else
				{
					loggermap1.put("API_Call_Status","Failed");
				}
				info zoho.crm.createRecord("Logger",loggermap1);
				return_message = "Process Successfully completed.";
			}
			else
			{
				updateMap = Map();
				updateMap.put("Status","Pending");
				// CTLZ-29976 - Re initiate digilocker ----- Dev team ----start
				// 				created_time = applicants.get("Created_Time_of_digilocker");
				// 				expiry = applicants.get("Expiry_Day_of_digilocker");
				// 				formatted_created_time = created_time.toDateTime("yyyy-MM-dd HH:mm:ss");
				// 				formatted_expiration_time = formatted_created_time.addDay(expiry);
				// 				current_time = zoho.currenttime;
				// 				//info "dev expiration_time_obj " + formatted_expiration_time;
				// 				//info "dev created_time_obj " + formatted_created_time;
				// 				//info "dev expiry " + expiry;
				// 				//info "dev created_time " + created_time;
				// 				if(current_time <= formatted_expiration_time)
				// 				{
				// 					link_valid = true;
				// 				}
				// 				else
				// 				{
				// 					link_valid = false;
				// 				}
				updateMap.put("Is_ReInitiate",true);
				info updateMap;
				info zoho.crm.updateRecord("Contacts",id,updateMap);
				return_message = "Digilocker process is pending from customer";
				// CTLZ-29976 - Re initiate digilocker ----- Dev team ----end
			}
			loggermap.put("API_Call_Status","Success");
			info response1.get("data").get("execution_path").get(0).get("time_taken") / 1000;
			loggermap.put("Time_Taken",(response1.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
		}
		else
		{
			loggermap.put("API_Call_Status","Failed");
			return_message = "API Failed";
		}
		logger_id = zoho.crm.createRecord("Logger",loggermap,{"trigger":{"workflow"}});
		// 			automation.CSEL_VCIP_LIVELINESS_DMS_UPDATE(logger_id.get("id"));
	}
	catch (e)
	{
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed","Digilocker_api > records updating.");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
		return e;
	}
	// response.put("message","Email sent OTP successfully!");
	//--------------------------DOB match ----Workflow rule added by Rajakeerthi-------------------------
	try 
	{
		final_update = Map();
		applicant = zoho.crm.getRecordById("Contacts",id);
		loan_id = ifnull(ifnull(applicant.getJSON("Account_Name"),Map()).getJSON("id"),"");
		pan = "";
		nsdl_name = "";
		update_map = Map();
		if(ifnull(applicant.getJSON("Applicants_Type"),"").equalsIgnoreCase("Applicant"))
		{
			pan = ifnull(applicant.getJSON("Applicant_PAN_No"),"");
			loan = zoho.crm.getRecordById("Accounts",loan_id);
			nsdl_name = loan.get("Account_Name");
			if(loan.get("Name1") != null)
			{
				nsdl_name = loan.get("Name1");
			}
		}
		else if(ifnull(applicant.getJSON("Applicants_Type"),"").equalsIgnoreCase("Co-applicant"))
		{
			pan = ifnull(applicant.getJSON("Co_App_PAN_No"),"");
			nsdl_name = applicant.get("Co_Applicant_Name");
		}
		if(ifnull(applicant.getJSON("Applicants_Type"),"").equalsIgnoreCase("Guarantor"))
		{
			pan = ifnull(applicant.getJSON("Guarantor_PAN_No"),"");
			nsdl_name = applicant.get("Guarantor_Name");
		}
		no = applicant.get("House_Flat_Shop_Unit_No1");
		add1 = applicant.get("Address_Line_1");
		add2 = applicant.get("Address_Line_2");
		landmark = applicant.get("Landmark");
		area = applicant.get("Area_or_Locality");
		pincode = applicant.get("Pincode").get("name");
		city = applicant.get("City2");
		state = applicant.get("Kyc_State");
		pan_ocr_name = "";
		pan_nsdl = "";
		ocr_name = "";
		gs_name = "";
		gs_address = "";
		ocr_name = "";
		fulladdress = no + "," + add1 + "," + add2 + "," + landmark + "," + area + "," + city + "," + state + "," + pincode;
		//KYC OCR fields
		type_val = applicant.get("Identification_Type");
		lead_val = applicant.get("LAN_NO");
		query = "select Response from Logger where (((Name='PAN API Response' and API_Call_Status='Success') and Loan_Application_ID='" + loan_id + "')and Applicant_PAN='" + pan + "')  order by Created_Time desc limit 0,1";
		queryMap = Map();
		queryMap.put("select_query",query);
		info query;
		pan_val = invokeurl
		[
			url :"https://www.zohoapis.in/crm/v8/coql"
			type :POST
			parameters:queryMap.toString()
			connection:"zohocrmall"
		];
		info pan_val;
		pan_nsdl_dob = "";
		if(pan_val != null)
		{
			if(pan_val.get("data").size() > 0)
			{
				response3 = ifnull(ifnull(ifnull(pan_val.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"");
				response3 = ifnull(ifnull(ifnull(ifnull(ifnull(response3.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),"");
				info response3;
				response3 = ifnull(response3.getJSON("result"),Map()).toMap();
				pan_nsdl_dob = ifnull(response3.getJSON("dob"),"");
			}
		}
		pan_ocr_dob = "";
		if(pan != "" && pan != null)
		{
			pan_ocr = zoho.crm.searchRecords("Logger","((Loan_Application_ID:equals:" + loan_id + ")and(Name:equals:PAN OCR API)and(Applicant_PAN:equals:" + pan + "))");
			info pan_ocr;
			if(pan_ocr.size() > 0)
			{
				response3 = ifnull(ifnull(ifnull(pan_ocr,List()).get(0),Map()).getJSON("OCR_Response"),"");
				response3 = ifnull(response3.getJSON("ocrData"),Map());
				info response3;
				pan_ocr_dob = ifnull(ifnull(response3.getJSON("dob"),Map()).getJSON("value"),"");
				pan_ocr_name = ifnull(ifnull(response3.getJSON("name"),Map()).getJSON("value"),"");
			}
		}
		kyc_type = ifnull(applicant.getJSON("KYC_Validated"),Map());
		kyc_ocr_dob = "";
		kyc_gs_dob = "";
		kyc_digi = "";
		info "loan_id    >>>> " + loan_id;
		info "id     >>>>> " + id;
		fulladdress_ocr = "";
		if(ifnull(kyc_type,"").equalsIgnoreCase("OCR Check"))
		{
			gs_type = ifnull(applicant.getJSON("Identification_Type"),"");
			info "gs_type    >>>> " + gs_type;
			query = "select OCR_Response,Details_type from Logger where (((Name='KYC OCR API' and API_Call_Status='Success') and Applicant_ID='" + id + "') and Loan_Application_ID='" + loan_id + "')and OCR_Type='" + gs_type + "' order by Created_Time desc limit 0,2";
			queryMap = Map();
			queryMap.put("select_query",query);
			// info query;
			kyc_ocr = invokeurl
			[
				url :"https://www.zohoapis.in/crm/v8/coql"
				type :POST
				parameters:queryMap.toString()
				connection:"zohocrmall"
			];
			info "kyc_ocr >>>> " + kyc_ocr;
			ocr_resp = Map();
			if(ifnull(kyc_ocr,"").toString().len() > 0)
			{
				for each  k in ifnull(kyc_ocr.getJSON("data"),List())
				{
					result_set = ifnull(ifnull(k.getJSON("OCR_Response"),Map()).getJSON("result"),List());
					if(result_set.toString().remove("[").remove("]").len() > 0)
					{
						for each  d in result_set
						{
							info d;
							d = d.toMap();
							info d.get("ocrData");
							// 					ocr_resp.putAll(ifnull(d.getJSON("details"),""));
							ocr_resp.putAll(d.get("ocrData"));
							if(fulladdress_ocr == "")
							{
								if(d.get("ocrData").get("address") != null)
								{
									fulladdress_ocr = d.get("ocrData").get("address").get("value");
								}
							}
							if(ocr_name == "")
							{
								if(d.get("ocrData").get("name") != null)
								{
									ocr_name = d.get("ocrData").get("name").get("value");
								}
							}
						}
					}
				}
			}
			info fulladdress_ocr;
			info ocr_resp;
			if(ifnull(gs_type,"").equalsIgnoreCase("Driving License"))
			{
				// 		gs = zoho.crm.searchRecords("Logger","((Loan_Application_ID:equals:" + loan_id + ")and(Name:equals:Driving License)and(API_Call_Status:equals:Success)and(Applicant_PAN:equals:" + pan + "))");
				query = "select Response,Details_type from Logger where (((Name='Driving License' and API_Call_Status='Success') and Applicant_PAN='" + pan + "') and Loan_Application_ID='" + loan_id + "') order by Created_Time desc limit 0,1";
				queryMap = Map();
				queryMap.put("select_query",query);
				// info query;
				gs = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/coql"
					type :POST
					parameters:queryMap.toString()
					connection:"zohocrmall"
				];
				info gs;
				if(gs != null)
				{
					gs = gs.get("data");
					if(gs.size() > 0)
					{
						response4 = ifnull(ifnull(ifnull(ifnull(ifnull(gs,List()).get(0),Map()).getJSON("Response"),Map()).getJSON("response"),Map()).getJSON("response_body"),Map());
						// 			info response;
						response4 = response4.toMap();
						response4 = ifnull(response4.getJSON("result"),Map());
						kyc_gs_dob = ifnull(response4.getJSON("dob"),"");
						if(response4.get("address") != null)
						{
							gs_address = response4.get("address").get(0).get("completeAddress");
						}
						gs_name = ifnull(response4.getJSON("name"),"");
					}
				}
				if(ifnull(ocr_resp.getJSON("dob"),"") != "")
				{
					kyc_ocr_dob = ifnull(ifnull(ocr_resp.getJSON("dob"),Map()).getJSON("value"),"");
				}
			}
			else if(ifnull(gs_type,"").equalsIgnoreCase("Voter ID"))
			{
				// 		gs = zoho.crm.searchRecords("Logger","((Loan_Application_ID:equals:" + loan_id + ")and(Name:equals:Voter ID)and(API_Call_Status:equals:Success)and(Applicant_PAN:equals:" + pan + "))");
				// 		if(gs.size() > 0)
				// 		{
				query = "select Response,Details_type from Logger where (((Name='Voter ID' and API_Call_Status='Success') and Applicant_PAN='" + pan + "') and Loan_Application_ID='" + loan_id + "') order by Created_Time desc limit 0,1";
				queryMap = Map();
				queryMap.put("select_query",query);
				// info query;
				gs = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/coql"
					type :POST
					parameters:queryMap.toString()
					connection:"zohocrmall"
				];
				info gs;
				if(gs != null)
				{
					gs = gs.get("data");
					if(gs.size() > 0)
					{
						response4 = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(gs,List()).get(0),Map()).getJSON("Response"),Map()).getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),"");
						info response4;
						response4 = response4.toMap();
						response4 = ifnull(response4.getJSON("result"),Map());
						kyc_gs_dob = ifnull(response4.getJSON("dob"),"");
						gs_name = ifnull(response4.getJSON("name"),"");
					}
				}
				if(ifnull(ocr_resp.getJSON("dob"),"") != "")
				{
					kyc_ocr_dob = ifnull(ifnull(ocr_resp.getJSON("dob"),Map()).getJSON("value"),"");
				}
			}
			else if(ifnull(gs_type,"").equalsIgnoreCase("Passport"))
			{
				query = "select Response,Details_type from Logger where (((Name='Passport' and API_Call_Status='Success') and Applicant_PAN='" + pan + "') and Loan_Application_ID='" + loan_id + "') order by Created_Time desc limit 0,1";
				queryMap = Map();
				queryMap.put("select_query",query);
				// info query;
				gs = invokeurl
				[
					url :"https://www.zohoapis.in/crm/v8/coql"
					type :POST
					parameters:queryMap.toString()
					connection:"zohocrmall"
				];
				info gs;
				if(gs != null)
				{
					gs = gs.get("data");
					if(gs.size() > 0)
					{
						response4 = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(gs,List()).get(0),Map()).getJSON("Response"),Map()).getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),"");
						info response4;
						response4 = response4.toMap();
						response4 = ifnull(response4.getJSON("result"),Map());
						kyc_gs_dob = ifnull(response4.getJSON("dob"),"");
						gs_name = response4.get("passport_holder_name").get("name_from_passport") + " " + response4.get("passport_holder_name").get("surname_from_passport");
					}
				}
				if(ifnull(ocr_resp.getJSON("dob"),"") != "")
				{
					kyc_ocr_dob = ifnull(ifnull(ocr_resp.getJSON("dob"),Map()).getJSON("value"),"");
				}
			}
			else if(ifnull(gs_type,"").equalsIgnoreCase("Aadhar"))
			{
				if(ifnull(ocr_resp.getJSON("dob"),"") != "")
				{
					kyc_ocr_dob = ifnull(ifnull(ocr_resp.getJSON("dob"),Map()).getJSON("value"),"");
				}
			}
		}
		else if(ifnull(kyc_type,"").equalsIgnoreCase("Aadhar KYC Digilocker"))
		{
			query = "select Response from Logger where (((((API='Digilocker Status' and API_Call_Status='Success') and Loan_Application_ID='" + loan_id + "') and Type_of_Applicant='" + applicant.get("Applicants_Type") + "')and Applicant_PAN='" + pan + "')and Digilocker_Email='" + applicant.get("Phone_Email") + "')  order by Created_Time desc limit 0,1";
			queryMap = Map();
			queryMap.put("select_query",query);
			// info query;
			digilocker = invokeurl
			[
				url :"https://www.zohoapis.in/crm/v8/coql"
				type :POST
				parameters:queryMap.toString()
				connection:"zohocrmall"
			];
			info "digilocker  >>> " + digilocker;
			if(ifnull(digilocker,"").toString().len() > 0)
			{
				response5 = ifnull(ifnull(ifnull(digilocker.getJSON("data"),List()).get(0),Map()).getJSON("Response"),Map());
				response5 = ifnull(ifnull(ifnull(ifnull(ifnull(response5.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map());
				kyc_ocr_dob = ifnull(ifnull(ifnull(ifnull(ifnull(response5.getJSON("actions"),List()).get(0),Map()).getJSON("details"),Map()).getJSON("aadhaar"),Map()).getJSON("dob"),"");
				fulladdress_ocr = ifnull(ifnull(ifnull(ifnull(ifnull(response5.getJSON("actions"),List()).get(0),Map()).getJSON("details"),Map()).getJSON("aadhaar"),Map()).getJSON("current_address"),"");
				ocr_name = ifnull(ifnull(ifnull(ifnull(ifnull(response5.getJSON("actions"),List()).get(0),Map()).getJSON("details"),Map()).getJSON("aadhaar"),Map()).getJSON("name"),"");
			}
		}
		info pan_ocr_dob;
		info pan_nsdl_dob;
		info kyc_gs_dob;
		info kyc_digi;
		info kyc_ocr_dob;
		if(pan_nsdl_dob != "")
		{
			pan_nsdl = pan_nsdl_dob.toList("-");
			pan_nsdl_dob = pan_nsdl.get(2) + "/" + pan_nsdl.get(1) + "/" + pan_nsdl.get(0);
		}
		if(kyc_gs_dob != "")
		{
			kyc_gs_dob = kyc_gs_dob.replaceAll("-","/");
		}
		if(pan_nsdl_dob.equalsIgnoreCase(pan_ocr_dob))
		{
			update_map.put("PAN_NSDL_DOB_vs_PAN_OCR_DOB",true);
		}
		else
		{
			update_map.put("PAN_NSDL_DOB_vs_PAN_OCR_DOB",false);
		}
		if(kyc_gs_dob.equalsIgnoreCase(kyc_ocr_dob))
		{
			update_map.put("KYC_DOB_from_GS_vs_KYC_DOB_from_OCR",true);
		}
		else
		{
			update_map.put("KYC_DOB_from_GS_vs_KYC_DOB_from_OCR",false);
		}
		if(pan_nsdl_dob.equalsIgnoreCase(kyc_ocr_dob))
		{
			update_map.put("PAN_NSDL_DOB_vs_KYC_DOB_from_OCR_Digilocker",true);
		}
		else
		{
			update_map.put("PAN_NSDL_DOB_vs_KYC_DOB_from_OCR_Digilocker",false);
		}
		// 	//address match
		//         //KYC OCR and DSA input
		if(fulladdress_ocr != "" && fulladdress_ocr != null)
		{
			loggermap = Map();
			loggermap.put("API","Address Match");
			loggermap.put("Name","Address Match API Response");
			loggermap.put("Loan_Application",{"id":loan_id});
			loggermap.put("Loan_Application_ID",loan_id);
			loggermap.put("Applicant_Name",applicants.get("full_name"));
			loggermap.put("Request_Time",zoho.currenttime);
			response6 = standalone.AddressMatchAPI(fulladdress_ocr,fulladdress,loan_id);
			info response6;
			loggermap.put("Response",response6);
			loggermap.put("Response_Time",zoho.currenttime);
			request = response6.get("data").get("execution_path").get(0).get("request");
			info request;
			if(request.containskey("request_headers"))
			{
				loggermap.put("Triggered_From","API");
			}
			else
			{
				loggermap.put("Triggered_From","Subform");
			}
			if(response6.get("data").get("execution_status") == "executed")
			{
				loggermap.put("API_Call_Status","Success");
				loggermap.put("Time_Taken",(response6.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				responseobj = response6.get("data").get("result");
				score = responseobj.get("score");
				try 
				{
					//Sandhya - commented as per face auth BRD
					// 					update_map.put("AddressMatchwithOCR_Score",(score * 100).round(2).toString());
				}
				catch (e)
				{
					//Sandhya - commented as per face auth BRD
					// 					update_map.put("AddressMatchwithOCR_Score","0");
					emp = Map();
					emp.put("details",dmp);
					emp.put("error_message",e.toString());
					emp.put("action_performed","Digilocker_api > Records updating.");
					info emp;
					info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
				}
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
			}
			loggermap.put("Application_Number",applicant.get("LAN_NO"));
			info zoho.crm.createRecord("Logger",loggermap);
		}
		else
		{
			update_map.put("AddressMatchwithOCR_Score","Not Applicable");
		}
		//         // //KYC GS and DSA input
		if(gs_address != "" && gs_address != null)
		{
			loggermap = Map();
			loggermap.put("API","Address Match");
			loggermap.put("Name","Address Match API Response");
			loggermap.put("Loan_Application",{"id":loan_id});
			loggermap.put("Loan_Application_ID",loan_id);
			loggermap.put("Applicant_Name",applicants.get("full_name"));
			loggermap.put("Request_Time",zoho.currenttime);
			response7 = standalone.AddressMatchAPI(gs_address,fulladdress,loan_id);
			info response7;
			loggermap.put("Response",response7);
			loggermap.put("Response_Time",zoho.currenttime);
			request = response7.get("data").get("execution_path").get(0).get("request");
			info request;
			if(request.containskey("request_headers"))
			{
				loggermap.put("Triggered_From","API");
			}
			else
			{
				loggermap.put("Triggered_From","Subform");
			}
			if(response7.get("data").get("execution_status") == "executed")
			{
				loggermap.put("API_Call_Status","Success");
				loggermap.put("Time_Taken",(response7.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				responseobj = response7.get("data").get("result");
				score = responseobj.get("score");
				try 
				{
					update_map.put("AddressMatchwithGS_Score",(score * 100).round(2).toString());
				}
				catch (e)
				{
					update_map.put("AddressMatchwithGS_Score","0");
					emp = Map();
					emp.put("details",dmp);
					emp.put("error_message",e.toString());
					emp.put("action_performed","Digilocker_api > Score updating.");
					info emp;
					info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
				}
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
			}
			loggermap.put("Application_Number",applicant.get("LAN_NO"));
			info zoho.crm.createRecord("Logger",loggermap);
		}
		else
		{
			update_map.put("AddressMatchwithGS_Score","Not Applicable");
		}
		//-----------------------------------
		//Name match pan nsdl vs pan ocr 
		info "pan_ocr_name" + pan_ocr_name;
		if(pan_ocr_name != "" && pan_ocr_name != null)
		{
			loggermap = Map();
			loggermap.put("Request_Time",zoho.currenttime);
			response8 = standalone.namesimilarity(pan_ocr_name,nsdl_name,loan_id);
			info response8;
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","Name Match");
			loggermap.put("Name","Name Match");
			loggermap.put("Response",response8);
			loggermap.put("Loan_Application",{"id":applicant.get("Account_Name").get("id")});
			loggermap.put("Loan_Application_ID",applicant.get("Account_Name").get("id"));
			loggermap.put("Applicant_ID",id);
			loggermap.put("Applicant_Name",applicant.get("full_name"));
			request = response8.get("data").get("execution_path").get(0).get("request");
			info request;
			if(request.containskey("request_headers"))
			{
				loggermap.put("Triggered_From","API");
			}
			else
			{
				loggermap.put("Triggered_From","Subform");
			}
			if(response8.get("data").get("execution_status") == "executed")
			{
				loggermap.put("API_Call_Status","Success");
				// 					info response8.get("data").get("execution_path").get(0).get("time_taken") / 1000;
				loggermap.put("Time_Taken",(response8.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				score = response8.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("score");
				info score;
				try 
				{
					// 						info score * 100;
					score = (score * 100).round(2);
				}
				catch (e)
				{
					info e;
					score = 0;
					emp = Map();
					emp.put("details",dmp);
					emp.put("error_message",e.toString());
					emp.put("action_performed","Digilocker_api > Score calculation.");
					info emp;
					info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
				}
				update_map.put("PAN_NSDL_vs_Pan_Name_From_OCR_Match_Score",score.toString());
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
			}
			loggermap.put("Application_Number",applicant.get("LAN_NO"));
			info zoho.crm.createRecord("Logger",loggermap);
		}
		else
		{
			update_map.put("PAN_NSDL_vs_Pan_Name_From_OCR_Match_Score","Not Applicable");
		}
		info update_map;
		//name match 1
		//Name match pan nsdl vs kyc ocr/digilocker
		if(ocr_name != "" && ocr_name != null)
		{
			loggermap = Map();
			loggermap.put("Request_Time",zoho.currenttime);
			response9 = standalone.namesimilarity(ocr_name,nsdl_name,loan_id);
			info response9;
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","Name Match");
			loggermap.put("Name","Name Match");
			loggermap.put("Response",response9);
			// 		loggermap.put("Loan_Application",{"id":loan_id});
			loggermap.put("Loan_Application",{"id":applicant.get("Account_Name").get("id")});
			loggermap.put("Loan_Application_ID",applicant.get("Account_Name").get("id"));
			loggermap.put("Applicant_ID",id);
			loggermap.put("Applicant_Name",applicant.get("full_name"));
			request = response9.get("data").get("execution_path").get(0).get("request");
			info request;
			if(request.containskey("request_headers"))
			{
				loggermap.put("Triggered_From","API");
			}
			else
			{
				loggermap.put("Triggered_From","Subform");
			}
			// 		loggermap.put("Loan_Application_ID",loan_id);
			if(response9.get("data").get("execution_status") == "executed")
			{
				loggermap.put("API_Call_Status","Success");
				// 					info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
				loggermap.put("Time_Taken",(response9.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				score = response9.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("score");
				info "score >>>>>" + score;
				try 
				{
					// 			info score * 100;
					score = (score * 100).round(2);
					scoreCard = score;
					info "scoreCard :" + scoreCard;
					// 				return_message = return_message + scoreCard;
					//--------------Name Matching Alart -------------Updated by Rajakeerthi-----------------
					// 			ret_message = "";
					if(applicant.get("Loan_Type") == "Personal Loan" && applicant.get("Applicant_Employment_Type") == "Salaried" && applicant.get("Applicants_Type") == "Applicant")
					{
						if(scoreCard >= 85)
						{
							ret_message = "\n\n Name Matches between PAN and Aadhar";
							update_map.put("Hard_Stop_Check",false);
						}
						else if(scoreCard < 85 && scoreCard >= 35)
						{
							ret_message = "\n\n Name mismatch between PAN and Aadhar Details";
							update_map.put("Hard_Stop_Check",false);
						}
						else if(scoreCard < 35)
						{
							//------------After Gira ticket (21131)---based on client reply--------
							ret_message = "\n\n Digio Process completed succcessfully. Name mismatch between PAN and Aadhar Details and case cannot be proceeded further. Kindly click on “Initiate Digilocker” button to Re-initiate Digilocker process once again";
							//------------BDR words--------
							//ret_message = "\n\n Name mismatch between PAN and Aadhar Details, Case cannot be proceeded, Please Re-initiate Digi Locker again";
							update_map.put("Hard_Stop_Check",true);
							update_map.put("Digilocker_request_success",false);
							update_map.put("KYC_Validated","-None-");
						}
					}
				}
				catch (e)
				{
					info e;
					score = 0;
					emp = Map();
					emp.put("details",dmp);
					emp.put("error_message",e.toString());
					emp.put("action_performed","Digilocker_api > Score Calculation and record updating.");
					info emp;
					info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
				}
				update_map.put("PAN_NSDL_name_Vs_KYC_name_from_OCR_digilocker",score.toString());
				// 			//--------------Name Matching Alart -------------Updated by Rajakeerthi-----------------
				// 			// 			ret_message = "";
				// 			if(applicant.get("Loan_Type") == "Personal Loan" && applicant.get("Applicant_Employment_Type") == "Salaried" && applicant.get("Type of Applicant") == "Applicant")
				// 			{
				// 				if(score > 85)
				// 				{
				// 					ret_message = "Name Matches between PAN and Aadhar";
				// 					update_map.put("Hard_Stop_Check",false);
				// 				}
				// 				else if(score <= 85 && score >= 55)
				// 				{
				// 					ret_message = "Name mismatch between PAN and Aadhar Details";
				// 					update_map.put("Hard_Stop_Check",false);
				// 				}
				// 				else if(score < 55)
				// 				{
				// 					ret_message = "Name mismatch between PAN and Aadhar Details, Case cannot be proceeded, Please Re-initiate Digi Locker again";
				// 					update_map.put("Hard_Stop_Check",true);
				// 				}
				// 			}
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
			}
			loggermap.put("Application_Number",applicant.get("LAN_NO"));
			info zoho.crm.createRecord("Logger",loggermap);
		}
		else
		{
			update_map.put("PAN_NSDL_name_Vs_KYC_name_from_OCR_digilocker","Not Applicable");
		}
		info update_map;
		//name match 2
		if(gs_name != "" && gs_name != null)
		{
			loggermap = Map();
			loggermap.put("Request_Time",zoho.currenttime);
			response10 = standalone.namesimilarity(gs_name,ocr_name,loan_id);
			info response10;
			loggermap.put("Response_Time",zoho.currenttime);
			loggermap.put("API","Name Match");
			loggermap.put("Name","Name Match");
			loggermap.put("Response",response10);
			// 		loggermap.put("Loan_Application",{"id":loan_id});
			loggermap.put("Loan_Application",{"id":applicant.get("Account_Name").get("id")});
			loggermap.put("Loan_Application_ID",applicant.get("Account_Name").get("id"));
			loggermap.put("Applicant_ID",id);
			loggermap.put("Applicant_Name",applicant.get("full_name"));
			request = response10.get("data").get("execution_path").get(0).get("request");
			info request;
			if(request.containskey("request_headers"))
			{
				loggermap.put("Triggered_From","API");
			}
			else
			{
				loggermap.put("Triggered_From","Subform");
			}
			// 		loggermap.put("Loan_Application_ID",loan_id);
			if(response10.get("data").get("execution_status") == "executed")
			{
				loggermap.put("API_Call_Status","Success");
				// 					info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
				loggermap.put("Time_Taken",(response10.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
				score = response10.get("data").get("execution_path").get(0).get("response").get("response_body").get("result").get("score");
				info score;
				try 
				{
					// 						info score * 100;
					score = (score * 100).round(2);
				}
				catch (e)
				{
					info e;
					score = 0;
					emp = Map();
					emp.put("details",dmp);
					emp.put("error_message",e.toString());
					emp.put("action_performed","Digilocker_api > Score calculation.");
					info emp;
					info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
				}
				update_map.put("KYC_name_from_GS_Vs_KYC_Name_From_OCR_Match_Score",score.toString());
			}
			else
			{
				loggermap.put("API_Call_Status","Failed");
			}
			loggermap.put("Application_Number",applicant.get("LAN_NO"));
			info zoho.crm.createRecord("Logger",loggermap);
		}
		else
		{
			update_map.put("KYC_name_from_GS_Vs_KYC_Name_From_OCR_Match_Score","Not Applicable");
		}
		update_map.put("Trigger_name_address",false);
		info update_map;
		info zoho.crm.updateRecord("Contacts",id,update_map);
	}
	catch (e)
	{
		// 	sendmail
		// 	[
		// 		from :zoho.adminuserid
		// 		to :"subhapriya.h@zohocorp.com"
		// 		subject :"match error"
		// 		message :id + " " + e
		// 	]
		info e;
		emp = Map();
		emp.put("details",dmp);
		emp.put("error_message",e.toString());
		emp.put("action_performed","Digilocker_api > DOB Matching checking > Name Matching Checking.");
		info emp;
		info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
	}
	//------------------end------------changed by rajakeerthi --------
	if(ret_message == null)
	{
		return return_message;
	}
	else
	{
		return return_message + ret_message;
	}
	//------------------Rajakeerthi End for Return Msg----------------
	//------------------------Existing Code-------------------------------------------------------------------
	// applicants = zoho.crm.getRecordById("Contacts",id);
	// loan_id = ifnull(ifnull(applicants.getJSON("Account_Name"),Map()).getJSON("id"),"");
	// loan_rec = zoho.crm.getRecordById("Accounts",loan_id);
	// app_rec_status = ifnull(loan_rec.getJSON("Applicant_Record_Status"),0);
	// l_data = Map();
	// try 
	// {
	// 	if(app_rec_status.toLong() != 2)
	// 	{
	// 		ump = Map();
	// 		ump.put("Applicant_Record_ID",id);
	// 		ump.put("Applicant_Record_Status",1);
	// 		l_data.put("ump_map",ump);
	// 		upresp = zoho.crm.updateRecord("Accounts",loan_id,ump);
	// 		l_data.put("upresp_value",upresp);
	// 	}
	// }
	// catch (error)
	// {
	// 	log_data = Map();
	// 	log_data.put("Name","Function Error - Save as Draft - Application (Wizard)");
	// 	log_data.put("Applicant",id);
	// 	log_data.put("Loan_Application",loan_id);
	// 	log_data.put("API","Function Error - Digilocker_api");
	// 	log_data.put("Response",l_data.toString());
	// 	log_data.put("Request",error.toString());
	// 	zoho.crm.createRecord("Logger",log_data);
	// }
	// try 
	// {
	// 	email = applicants.get("Phone_Email");
	// 	applicant_type = applicants.get("Applicants_Type");
	// 	app_no = applicants.get("LAN_NO");
	// 	if(applicant_type.equalsIgnoreCase("Applicant"))
	// 	{
	// 		pan = applicants.get("Applicant_PAN_No");
	// 	}
	// 	else if(applicant_type.equalsIgnoreCase("Co-applicant"))
	// 	{
	// 		pan = applicants.get("Co_App_PAN_No");
	// 	}
	// 	else if(applicant_type.equalsIgnoreCase("Guarantor"))
	// 	{
	// 		pan = applicants.get("Guarantor_PAN_No");
	// 	}
	// 	query = "select Digilocker_request_id from Logger where (API='Digilocker API' and ((Digilocker_Email='" + email + "' and Loan_Application_ID=" + loan_id + ") and Type_of_Applicant='" + applicant_type + "') )  order by Created_Time desc limit 0,1";
	// 	queryMap = Map();
	// 	queryMap.put("select_query",query);
	// 	info query;
	// 	resp = invokeurl
	// 	[
	// 		url :"https://www.zohoapis.in/crm/v8/coql"
	// 		type :POST
	// 		parameters:queryMap.toString()
	// 		connection:"zohocrmall"
	// 	];
	// 	info resp;
	// 	req_id = resp.get("data").get(0).get("Digilocker_request_id");
	// 	info req_id;
	// 	// 	response = "";
	// 	response = Map();
	// 	header_data = Map();
	// 	header_data.put("X-SERVICE-NAME","ZohoCRM");
	// 	header_data.put("X-SERVICE-ORG","60023672997");
	// 	info header_data;
	// 	details = Map();
	// 	details.put("kyc_request_id",req_id);
	// 	//info details;
	// 	execute = Map();
	// 	execute.put("consent_obtained",true);
	// 	execute.put("details",details);
	// 	//info execute;
	// 	lt = List();
	// 	lt.add("execution_path");
	// 	body = Map();
	// 	body.put("data",execute);
	// 	body.put("include",lt);
	// 	info body;
	// 	loggermap = Map();
	// 	loggermap.put("Request_Time",zoho.currenttime);
	// 	response = invokeurl
	// 	[
	// 		url :"https://phonebridge.zoho.in/bfsibridge/v1/features/DIGILOCKER/actions/digilocker_request_status"
	// 		type :POST
	// 		parameters:body.toString()
	// 		headers:header_data
	// 		connection:"bfsibridge"
	// 		content-type:"application/json"
	// 	];
	// 	info response;
	// 	loggermap.put("Response_Time",zoho.currenttime);
	// 	loggermap.put("Name","Digilocker Status");
	// 	loggermap.put("API","Digilocker Status");
	// 	loggermap.put("Loan_Application",{"id":loan_id});
	// 	loggermap.put("Loan_Application_ID",loan_id);
	// 	// 	loggermap.put("Applicant",{"id":id});
	// 	loggermap.put("Applicant_ID",id.toString());
	// 	loggermap.put("Application_Number",app_no);
	// 	loggermap.put("Response",response);
	// 	loggermap.put("Digilocker_Email",email);
	// 	loggermap.put("Type_of_Applicant",applicant_type);
	// 	loggermap.put("Applicant_PAN",pan);
	// 	return_message = "";
	// 	if(response.get("data").get("execution_status") == "executed")
	// 	{
	// 		response_map_main = response.get("data").get("execution_path").get(0).get("response").get("response_body").toMap();
	// 		status = response_map_main.get("actions").get(0).get("details");
	// 		info status;
	// 		info !status.isEmpty();
	// 		// 		status = true;
	// 		if(status != null && status != "" && !status.isEmpty())
	// 		{
	// 			res = response_map_main.get("actions").get(0).get("details").get("aadhaar");
	// 			// 				info res;
	// 			dateval = res.get("dob");
	// 			date_list = dateval.toList("/");
	// 			updateMap = Map();
	// 			gender_val = "";
	// 			if(res.get("gender").equals("F"))
	// 			{
	// 				gender_val = "Female";
	// 			}
	// 			else if(res.get("gender").equals("M"))
	// 			{
	// 				gender_val = "Male";
	// 			}
	// 			else
	// 			{
	// 				gender_val = "Others";
	// 			}
	// 			updateMap.put("Name_as_per_Aadhar",res.get("name"));
	// 			updateMap.put("Digilocker_Aadhar_Gender",gender_val);
	// 			updateMap.put("Digilocker_Aadhar_Date_of_Birth",date_list.get(2) + "-" + date_list.get(1) + "-" + date_list.get(0));
	// 			updateMap.put("Digilocker_Aadhar_KYC_Address",res.get("current_address"));
	// 			updateMap.put("Aadhar_Number",res.get("id_number").replaceAll("x",""));
	// 			// 			updateMap.put("Address_Line_1",res.get("current_address_details").get("address"));
	// 			//address split
	// 			header_data = Map();
	// 			header_data.put("X-SERVICE-NAME","ZohoCRM");
	// 			header_data.put("X-SERVICE-ORG","60023672997");
	// 			info header_data;
	// 			details = Map();
	// 			details.put("address",res.get("current_address_details").get("address"));
	// 			//info details;
	// 			execute = Map();
	// 			execute.put("consent_obtained",true);
	// 			execute.put("details",details);
	// 			//info execute;
	// 			lt = List();
	// 			lt.add("execution_path");
	// 			body = Map();
	// 			body.put("data",execute);
	// 			body.put("include",lt);
	// 			info body;
	// 			loggermap_split = Map();
	// 			loggermap_split.put("Request_Time",zoho.currenttime);
	// 			response_split = invokeurl
	// 			[
	// 				url :"https://phonebridge.zoho.in/bfsibridge/v1/features/ADDRESS_SPLIT/actions/execute"
	// 				type :POST
	// 				parameters:body.toString()
	// 				headers:header_data
	// 				connection:"bfsibridge"
	// 				content-type:"application/json"
	// 			];
	// 			info response_split;
	// 			loggermap_split.put("Response_Time",zoho.currenttime);
	// 			loggermap_split.put("Name","Address split");
	// 			loggermap_split.put("API","Address split");
	// 			loggermap_split.put("Loan_Application",{"id":loan_id});
	// 			loggermap_split.put("Loan_Application_ID",loan_id.toString());
	// 			loggermap_split.put("Applicant_ID",id.toString());
	// 			loggermap_split.put("Application_Number",app_no);
	// 			loggermap_split.put("Response",response_split);
	// 			return_message = "";
	// 			if(response_split.get("data").get("execution_status") == "executed")
	// 			{
	// 				result_set = response_split.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
	// 				info result_set;
	// 				addressline1 = "";
	// 				if(result_set.get("street") != "" && result_set.get("street") != null)
	// 				{
	// 					addressline1 = addressline1 + result_set.get("street") + " ";
	// 				}
	// 				if(result_set.get("locality") != "" && result_set.get("locality") != null)
	// 				{
	// 					addressline1 = addressline1 + result_set.get("locality") + " ";
	// 				}
	// 				if(result_set.get("untagged") != "" && result_set.get("untagged") != null)
	// 				{
	// 					addressline1 = addressline1 + result_set.get("untagged") + " ";
	// 				}
	// 				updateMap.put("Address_Line_1",addressline1);
	// 				addressline2 = "";
	// 				if(result_set.get("district") != "" && result_set.get("district") != null)
	// 				{
	// 					addressline2 = addressline2 + result_set.get("district") + " ";
	// 				}
	// 				if(res.get("current_address_details").get("district_or_city") != "")
	// 				{
	// 					addressline2 = addressline2 + res.get("current_address_details").get("district_or_city") + " ";
	// 				}
	// 				if(result_set.get("State") != "")
	// 				{
	// 					addressline2 = addressline2 + result_set.get("State") + " ";
	// 				}
	// 				updateMap.put("Address_Line_2",addressline2);
	// 				updateMap.put("House_Flat_Shop_Unit_No1",result_set.get("House"));
	// 				loggermap.put("API_Call_Status","Success");
	// 				info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
	// 				loggermap_split.put("Time_Taken",(response_split.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
	// 			}
	// 			else
	// 			{
	// 				loggermap_split.put("API_Call_Status","Failed");
	// 			}
	// 			info zoho.crm.createRecord("Logger",loggermap_split);
	// 			// 			updateMap.put("Address_Line_2",res.get("current_address"));
	// 			// 			updateMap.put("House_Flat_Shop_Unit_No1",res.get("current_address_details").get("address"));
	// 			updateMap.put("Area_or_Locality",res.get("current_address_details").get("locality_or_post_office"));
	// 			updateMap.put("City2",res.get("current_address_details").get("district_or_city"));
	// 			pincode = zoho.crm.searchRecords("Branch_Master","(Name:equals:" + res.get("current_address_details").get("pincode") + ")");
	// 			if(pincode.size() > 0)
	// 			{
	// 				updateMap.put("Pincode",pincode.get(0).get("id"));
	// 			}
	// 			updateMap.put("Status","Success");
	// 			updateMap.put("Digilocker",true);
	// 			info updateMap;
	// 			info zoho.crm.updateRecord("Contacts",id,updateMap);
	// 			header_data = Map();
	// 			header_data.put("X-SERVICE-NAME","ZohoCRM");
	// 			header_data.put("X-SERVICE-ORG","60023672997");
	// 			info header_data;
	// 			details = Map();
	// 			details.put("doc_id",response_map_main.get("actions").get(0).get("execution_request_id"));
	// 			//info details;
	// 			execute = Map();
	// 			execute.put("consent_obtained",true);
	// 			execute.put("details",details);
	// 			//info execute;
	// 			lt = List();
	// 			lt.add("execution_path");
	// 			body = Map();
	// 			body.put("data",execute);
	// 			body.put("include",lt);
	// 			info body;
	// 			// 	loanid = "";
	// 			//get_media api
	// 			loggermap1 = Map();
	// 			loggermap1.put("Request_Time",zoho.currenttime);
	// 			response1 = invokeurl
	// 			[
	// 				url :"https://phonebridge.zoho.in/bfsibridge/v1/features/DIGILOCKER/actions/get_media"
	// 				type :POST
	// 				parameters:body.toString()
	// 				headers:header_data
	// 				connection:"bfsibridge"
	// 				content-type:"application/json"
	// 			];
	// 			//	info response;
	// 			loggermap1.put("Response_Time",zoho.currenttime);
	// 			loggermap1.put("API","Digilocker Report");
	// 			loggermap1.put("Name","Digilocker Report API");
	// 			loggermap1.put("Loan_Application",{"id":loan_id});
	// 			// 			app_no = "";
	// 			loggermap1.put("Application_Number",app_no);
	// 			loggermap1.put("Response",response1);
	// 			responsetFile = response1.toFile("API Reponse.json");
	// 			responsetFile.setParamName("file");
	// 			response_file = invokeurl
	// 			[
	// 				url :"https://www.zohoapis.in/crm/v8/files"
	// 				type :POST
	// 				files:responsetFile
	// 				connection:"zohocrmall"
	// 			];
	// 			fileid_digio = response_file.get("data").get(0).get("details").get("id");
	// 			info fileid_digio;
	// 			loggermap1.put("API_Response_File",{{"file_id":fileid_digio}});
	// 			if(response.get("data").get("execution_status") == "executed")
	// 			{
	// 				loggermap1.put("API_Call_Status","Success");
	// 				info response1.get("data").get("execution_path").get(0).get("time_taken") / 1000;
	// 				loggermap1.put("Time_Taken",(response1.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
	// 				image_val = response1.get("data").get("result").get("file").get("content");
	// 				// info image_val;
	// 				image = zoho.encryption.base64DecodeToFile(image_val,"Digilocker_report.zip");
	// 				info image;
	// 				// reportFile = response.toFile("digilocker.txt");
	// 				// image_file=image.toFile("digilocker.png");
	// 				image.setParamName("file");
	// 				response_file = invokeurl
	// 				[
	// 					url :"https://www.zohoapis.in/crm/v8/files"
	// 					type :POST
	// 					files:image
	// 					connection:"zohocrmall"
	// 				];
	// 				fileid = response_file.get("data").get(0).get("details").get("id");
	// 				info fileid;
	// 				updateMap.put("Complete_Aadhar_Report_file",{{"file_id":fileid}});
	// 				info zoho.crm.updateRecord("Contacts",id,updateMap);
	// 				contacts = zoho.crm.getRecordById("Contacts",id);
	// 				updateMap = Map();
	// 				preview_url = "https://crm.zoho.in" + contacts.get("Complete_Aadhar_Report_file").getJSON("download_Url");
	// 				updateMap.put("Complete_Aadhar_Report",preview_url);
	// 				info zoho.crm.updateRecord("Contacts",id,updateMap);
	// 				// 				loggermap1.put("Digilocker_Report",{{"file_id":fileid}});
	// 			}
	// 			else
	// 			{
	// 				loggermap1.put("API_Call_Status","Failed");
	// 			}
	// 			info zoho.crm.createRecord("Logger",loggermap1);
	// 			return_message = "Process Successfully completed.";
	// 		}
	// 		else
	// 		{
	// 			updateMap = Map();
	// 			updateMap.put("Status","Pending");
	// 			info updateMap;
	// 			info zoho.crm.updateRecord("Contacts",id,updateMap);
	// 			return_message = "Digilocker process is pending from customer";
	// 		}
	// 		loggermap.put("API_Call_Status","Success");
	// 		info response.get("data").get("execution_path").get(0).get("time_taken") / 1000;
	// 		loggermap.put("Time_Taken",(response.get("data").get("execution_path").get(0).get("time_taken") / 1000).toString() + " secs");
	// 	}
	// 	else
	// 	{
	// 		loggermap.put("API_Call_Status","Failed");
	// 	}
	// 	info zoho.crm.createRecord("Logger",loggermap);
	// }
	// catch (e)
	// {
	// 	return e;
	// }
	// // response.put("message","Email sent OTP successfully!");
	// return return_message;
}
catch (e)
{
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed","Digilocker_api > Overall Catch");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
}
