void automation.Address_Details(Int app_id)
{
try 
{
	app = zoho.crm.getRecordById("Contacts",app_id);
	app_no = ifnull(app.getJSON("LAN_NO"),"");
	loan_id = ifnull(ifnull(app.getJSON("Account_Name"),Map()).getJSON("id"),"");
	first_name = ifnull(app.getJSON("First_Name1"),"");
	last_name = ifnull(app.getJSON("Last_Name"),"");
	app_type = ifnull(app.getJSON("Applicants_Type"),"");
	app_emp = ifnull(app.getJSON("Applicant_Employment_Type"),"");
	co_emp = ifnull(app.getJSON("Co_Applicant_Employment_Type"),"");
	guarantor_emp = ifnull(app.getJSON("Guarantor_Employment_Type"),"");
	owner = ifnull(ifnull(app.getJSON("Owner"),Map()).getJSON("id"),"");
	name = "";
	if(app_type == "Applicant")
	{
		name = ifnull(ifnull(app.getJSON("Account_Name"),Map()).getJSON("name"),"");
	}
	else if(app_type == "Co-applicant")
	{
		if(!isNull(app.getJSON("Co_Applicant_Entity_Name")))
		{
			name = app.getJSON("Co_Applicant_Entity_Name");
		}
		else
		{
			name = app.getJSON("Co_Applicant_Name");
		}
	}
	else if(app_type == "Guarantor")
	{
		if(!isNull(app.getJSON("Guarantor_Entity_Name")))
		{
			name = app.getJSON("Guarantor_Entity_Name");
		}
		else
		{
			name = app.getJSON("Guarantor_Name");
		}
	}
	individual = true;
	text = "";
	if(app_type.equalsIgnoreCase("Applicant"))
	{
		info !app_emp.equalsIgnoreCase("Sole Proprietor");
		info app_emp != "";
		info app_emp != null;
		if(app_emp.equalsIgnoreCase("Non Sole Proprietor"))
		{
			individual = false;
			text = text + "test" + individual;
		}
	}
	else if(app_type.equalsIgnoreCase("co-applicant"))
	{
		if(co_emp.containsIgnoreCase("entity"))
		{
			individual = false;
		}
	}
	else if(app_type.equalsIgnoreCase("Guarantor"))
	{
		if(guarantor_emp.containsIgnoreCase("entity"))
		{
			individual = false;
		}
	}
	info "individual ---> " + individual;
	details_available = false;
	if(individual)
	{
		info "test";
		// 		name = first_name + " " + last_name;
		address_details = Map();
		address_details.put("Name",app_no);
		address_details.put("Loan_Application",{"id":loan_id});
		address_details.put("Applicant",{"id":app_id});
		address_details.put("Owner",{"id":owner});
		state_of_record = "";
		update_rec_id = zoho.crm.getRelatedRecords("Address_Details","Contacts",app_id);
		// 	info update_rec_id;
		if(update_rec_id.size() > 0)
		{
			update_rec_id = ifnull(ifnull(ifnull(update_rec_id,List()).get(0),Map()).getJSON("id"),"");
			state_of_record = "update";
		}
		else
		{
			state_of_record = "create";
		}
		kyc_proof = ifnull(app.getJSON("Enter_type_of_ownership_to_be_uploaded"),"");
		api_logger = "";
		if(app.get("Is_KYC_address_is_Rented_or_Owned") == "Owned")
		{
			if(kyc_proof != null)
			{
				if(kyc_proof.equalsIgnoreCase("Electricity Bill"))
				{
					api_logger = "ELECTRICITY";
				}
				else if(kyc_proof.equalsIgnoreCase("Property Tax Receipt"))
				{
					api_logger = "Property";
				}
				if(api_logger != "")
				{
					details_available = true;
					address_details.put("KYC_Address_Proof_Type",kyc_proof);
					address_details.put("KYC_Address_Ownership_Type","Owned");
					query = "select Response from Logger where (((((Name like '%" + api_logger.replaceAll("[/'\"]","") + "%' and API_Call_Status='Success') and Loan_Application_ID='" + loan_id.replaceAll("[/'\"]","") + "') and Address_Type='KYC') and Applicant_Name='" + name.replaceAll("[/'\"]","") + "') and Type_of_Applicant='" + app_type.replaceAll("[/'\"]","") + "')  order by Created_Time desc limit 0,1";
					text = text + query;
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
					info "resp" + resp;
					if(api_logger.equalsIgnoreCase("Electricity"))
					{
						if(resp.get("data").size() > 0)
						{
							text = text + ifnull(resp.getJSON("data"),Map()).toString();
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							// 					info resp.get("data").get("execution_path").get(0).get("response").get("response_body");
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),Map());
							// 			info resp;
							consumer_id = ifnull(app.getJSON("KYC_Electricity_Customer_Id_No"),"");
							info "consumer_id" + consumer_id;
							address_details.put("KYC_Customer_ID_no",ifnull(app.getJSON("KYC_Electricity_Customer_Id_No"),""));
							// 					address_details.put("KYC_Customer_ID_no",ifnull(resp.getJSON("consumer_number"),""));
							//address_details.put("KYC_Bill_Due_Date",resp.get("bill_amount").replaceAll("Rs. ",""));
							// 			info app.get("KYC_Electricity_Service_Provider_Name");
							address_details.put("KYC_Service_Provider_Name",ifnull(app.getJSON("KYC_Electricity_Service_Provider_Name"),"").toString());
							address_details.put("KYC_Email_Address",ifnull(resp.getJSON("email_address"),""));
							address_details.put("KYC_Consumer_Name",ifnull(resp.getJSON("consumer_name"),""));
							address_details.put("KYC_Mobile_number",ifnull(resp.getJSON("mobile_number"),""));
							address_details.put("KYC_Address",ifnull(resp.getJSON("address"),""));
							address_details.put("KYC_Total_Amount",ifnull(resp.getJSON("total_amount"),""));
							address_details.put("KYC_Amount_Payable",ifnull(resp.getJSON("amount_payable"),0).replaceAll("Rs. ","").replaceAll(",",""));
							address_details.put("KYC_Bill_Amount",ifnull(resp.getJSON("bill_amount"),0).replaceAll("Rs. ","").replaceAll(",",""));
							info ifnull(resp.getJSON("bill_due_date"),"");
							//info "BILL DATE";
							if(ifnull(resp.getJSON("bill_due_date"),"").toString().len() > 0)
							{
								due_date = ifnull(resp.getJSON("bill_due_date"),"");
								if(due_date.contains("/"))
								{
									delimiter = "/";
								}
								else
								{
									delimiter = "-";
								}
								split_date = due_date.toString().toList(delimiter);
								address_details.put("KYC_Bill_Due_Date",split_date.get(2) + '-' + split_date.get(1) + '-' + split_date.get(0));
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("Property"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 						info resp;
							resp = resp.get("data").get("execution_path").get(0).get("response");
							// 						info resp;
							resp = ifnull(ifnull(resp.getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							address_details.put("KYC_Property_Number",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("propertyId"),""));
							address_details.put("KYC_Property_Bill_state",ifnull(app.getJSON("KYC_Property_Bill_state"),""));
							address_details.put("KYC_Property_Bill_City",ifnull(app.getJSON("KYC_Property_Bill_City"),""));
							address_details.put("KYC_Property_Address",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("propertyAddress"),""));
							address_details.put("KYC_Name_of_the_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("ownerName"),""));
							address_details.put("KYC_Pan_No_of_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("panNo"),""));
							address_details.put("KYC_Mobile_No_of_the_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("mobileNo"),""));
							address_details.put("KYC_Email",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("email"),""));
							address_details.put("KYC_Billing_Name_of_property",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("BillingName"),""));
							address_details.put("KYC_Billing_Address_of_property",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("BillingAddress"),""));
							address_details.put("KYC_Total_Tax",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalTax"),""));
							address_details.put("KYC_Total_Property_Tax_Due",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalTaxDue"),""));
							address_details.put("KYC_Total_Amount_Paid_Rs",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalamountPaidRs"),""));
						}
					}
					info address_details;
				}
			}
		}
		else
		{
			address_details.put("KYC_Address_Proof_Type","");
			address_details.put("KYC_Address_Ownership_Type","Rented");
		}
		//communication
		comm_flag = false;
		address_details.put("Communication_address_proof_same_as_KYC",app.get("Communication_address_same_as_KYC_address"));
		address_details.put("Permanent_address_proof_same_as_Communication",app.get("Permanent_address_same_as_Communication_address"));
		address_details.put("Permanent_address_proof_same_as_KYC",app.get("Permanent_address_same_as_KYC_address"));
		info ifnull(app.getJSON("Is_Communication_address_is_Rented_or_Owned"),"").toString().len();
		if(ifnull(app.getJSON("Is_Communication_address_is_Rented_or_Owned"),"").toString().len() > 0)
		{
			info "in comm";
			info ifnull(app.getJSON("Is_Communication_address_is_Rented_or_Owned"),"");
			address_details.put("Communication_Address_Ownership_Type",ifnull(app.getJSON("Is_Communication_address_is_Rented_or_Owned"),""));
			if(ifnull(app.getJSON("Is_Communication_address_is_Rented_or_Owned"),"").equalsIgnoreCase("Owned"))
			{
				comm_proof = ifnull(app.getJSON("Com_Enter_type_of_ownership_to_be_uploaded"),"");
				if(!app.get("Communication_address_same_as_KYC_address"))
				{
					comm_flag = true;
				}
			}
			else
			{
				comm_proof = ifnull(app.getJSON("CA_Enter_Type_of_Rental_Proof_to_Upload"),"");
				comm_flag = true;
			}
			if(comm_proof != null && comm_proof != "" && comm_flag)
			{
				api_logger = "";
				if(comm_proof.equalsIgnoreCase("Electricity Bill"))
				{
					api_logger = "ELECTRICITY";
				}
				else if(comm_proof.equalsIgnoreCase("Property Tax Receipt") || comm_proof.equalsIgnoreCase("Property or Municipal Tax receipt"))
				{
					api_logger = "Property";
				}
				else if(comm_proof.equalsIgnoreCase("Telephone bill"))
				{
					api_logger = "TELEPHONE";
				}
				else if(comm_proof.equalsIgnoreCase("Post-paid mobile phone bill"))
				{
					api_logger = "Postpaid mobile Phone Bill";
				}
				else if(comm_proof.equalsIgnoreCase("Piped gas bill"))
				{
					api_logger = "PNG";
				}
				else if(comm_proof.equalsIgnoreCase("Gas cylinder bill"))
				{
					api_logger = "LPG";
				}
				else if(comm_proof.equalsIgnoreCase("Voter Id"))
				{
					api_logger = "Voter Id";
				}
				else if(comm_proof.equalsIgnoreCase("Valid passport"))
				{
					api_logger = "Passport";
				}
				else if(comm_proof.equalsIgnoreCase("Driving License"))
				{
					api_logger = "Driving";
				}
				info api_logger + "api_logger 123";
				if(api_logger != "")
				{
					details_available = true;
					// 				info "Communi";
					address_details.put("Communication_Address_Proof_type",comm_proof);
					query = "select Response from Logger where (((((Name like '%" + api_logger.replaceAll("[/'\"]","") + "%' and API_Call_Status='Success') and Loan_Application_ID='" + loan_id.replaceAll("[/'\"]","") + "') and Address_Type='Communication') and Applicant_Name='" + name.replaceAll("[/'\"]","") + "') and Type_of_Applicant='" + app_type.replaceAll("[/'\"]","") + "')  order by Created_Time desc limit 0,1";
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
					// 				info "testing---> "+resp.isEmpty();
					// 				info "testing---> "+resp.size();
					// 				if(resp.size() >0){
					// 					info "1";
					// 				}
					// 				else{
					// 										info "0";
					// 				}
					if(api_logger.equalsIgnoreCase("Electricity"))
					{
						// 					if(ifnull(resp.getJSON("data"),List()).size() > 0)
						if(ifnull(resp,List()).size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							address_details.put("CA_Customer_ID_no",ifnull(app.getJSON("Electricity_Customer_ID_No"),""));
							// 						address_details.put("CA_Customer_ID_no",ifnull(resp.getJSON("consumer_number"),""));
							address_details.put("CA_Service_Provider_Name",ifnull(app.getJSON("Electricity_Service_Provider_Name"),""));
							address_details.put("CA_Email_Address",ifnull(resp.getJSON("email_address"),""));
							address_details.put("CA_Consumer_Name",ifnull(resp.getJSON("consumer_name"),""));
							address_details.put("CA_Mobile_number",ifnull(resp.getJSON("mobile_number"),""));
							address_details.put("CA_Address",ifnull(resp.getJSON("address"),""));
							address_details.put("CA_Total_Amount",ifnull(resp.getJSON("total_amount").replaceAll("Rs. ","").replaceAll(",",""),0));
							address_details.put("CA_Amount_Payable",ifnull(resp.getJSON("amount_payable"),0).replaceAll("Rs. ","").replaceAll(",",""));
							address_details.put("CA_Bill_Amount",ifnull(resp.getJSON("bill_amount"),0).replaceAll("Rs. ","").replaceAll(",",""));
							//CF Fixes
							// 							if(ifnull(resp.getJSON("bill_date"),"").toString().len() > 0)
							// 							{
							// 								//info "bill--> "+resp.getJSON("bill_date");
							// 								day = resp.getJSON("bill_date").getDay();
							// 								month = resp.getJSON("bill_date").getMonth();
							// 								year = resp.getJSON("bill_date").getYear();
							// 								if(month < 10)
							// 								{
							// 									month = "0" + month;
							// 								}
							// 								if(day < 10)
							// 								{
							// 									day = "0" + day;
							// 								}
							// 								//info year+"-"+month+"-"+day;
							// 								address_details.put("CA_Bill_Due_Date",ifnull(year + "-" + month + "-" + day,""));
							// 							}
							if(ifnull(resp.getJSON("bill_due_date"),"").toString().len() > 0)
							{
								due_date = ifnull(resp.getJSON("bill_due_date"),"");
								if(due_date.contains("/"))
								{
									delimiter = "/";
								}
								else
								{
									delimiter = "-";
								}
								split_date = due_date.toString().toList(delimiter);
								address_details.put("CA_Bill_Due_Date",split_date.get(2) + '-' + split_date.get(1) + '-' + split_date.get(0));
							}
							//CF Fixes
						}
					}
					else if(api_logger.equalsIgnoreCase("Property"))
					{
						if(ifnull(resp,List()).size() > 0)
						{
							info resp;
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							info resp;
							// 								resp=ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("response"),Map());
							resp = resp.get("data").get("execution_path").get(0).get("response");
							info resp;
							resp = ifnull(ifnull(resp.getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							address_details.put("CA_Property_Number",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("propertyId"),""));
							address_details.put("CA_Property_Bill_state",ifnull(app.getJSON("Property_Bill_State"),""));
							address_details.put("CA_Property_Bill_City",ifnull(app.getJSON("Property_Bill_City1"),""));
							address_details.put("CA_Property_Address",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("propertyAddress"),""));
							address_details.put("CA_Name_of_the_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("ownerName"),""));
							address_details.put("CA_Pan_No_of_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("panNo"),""));
							address_details.put("CA_Mobile_No_of_the_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("mobileNo"),""));
							address_details.put("CA_Email",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("email"),""));
							address_details.put("CA_Billing_Name_of_property",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("BillingName"),""));
							address_details.put("CA_Billing_Address_of_property",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("BillingAddress"),""));
							address_details.put("CA_Total_Tax",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalTax"),""));
							address_details.put("CA_Total_Property_Tax_Due",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalTaxDue"),0));
							address_details.put("CA_Total_Amount_Paid_Rs",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalamountPaidRs"),0));
						}
					}
					else if(api_logger.equalsIgnoreCase("TELEPHONE"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							address_details.put("CA_LandLine_No",ifnull(resp.getJSON("telephone_no"),"").toList("-").get(1));
							address_details.put("CA_Landline_Address",ifnull(resp.getJSON("address"),""));
							address_details.put("CA_Landline_Std_Code",ifnull(resp.getJSON("telephone_no"),"").toList("-").get(0));
							address_details.put("CA_Landline_User_Name",ifnull(resp.getJSON("name"),""));
						}
					}
					else if(api_logger.equalsIgnoreCase("Postpaid mobile Phone Bill"))
					{
						if(ifnull(resp.getJSON("data"),List()).size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),Map());
							info resp;
							// 						info resp.get("connectionStatus");
							address_details.put("CA_Postpaid_Mobile_No",ifnull(ifnull(resp.getJSON("msisdn"),Map()).getJSON("msisdn"),""));
							address_details.put("CA_Subscriber_status",ifnull(resp.getJSON("subscriberStatus"),""));
							address_details.put("CA_Network_Name",ifnull(ifnull(resp.getJSON("currentServiceProvider"),Map()).getJSON("networkName"),""));
							address_details.put("CA_Country_Name",ifnull(ifnull(resp.getJSON("currentServiceProvider"),Map()).getJSON("countryName"),""));
							address_details.put("CA_Connection_Type",ifnull(resp.getJSON("connectionType"),""));
							address_details.put("CA_Is_Ported",ifnull(resp.getJSON("isPorted"),"").toString());
						}
					}
					else if(api_logger.equalsIgnoreCase("LPG"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							// 									resp = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							// 						info resp;
							resp = resp.get("data").get("result");
							address_details.put("CA_LPG_ID_no",ifnull(resp.getJSON("consumer_no"),""));
							address_details.put("CA_Consumername",ifnull(resp.getJSON("consumer_name"),""));
							address_details.put("CA_Consumer_Contact",ifnull(resp.getJSON("consumer_contact"),""));
							address_details.put("CA_Consumer_Address",ifnull(resp.getJSON("consumer_address"),""));
							if(ifnull(resp.getJSON("last_booking_date"),"").toString().len() > 0)
							{
								address_details.put("CA_Last_Booking_Date",ifnull(resp.getJSON("last_booking_date").toDate(),0));
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("PNG"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							info "resp=======" + resp;
							// 							resp = resp.get("statusMessage");
							if(resp.getJSON("execute") != null)
							{
								data = "execute";
							}
							else if(resp.getJSON("data") != null)
							{
								data = "data";
							}
							resp = ifnull(ifnull(resp.getJSON(data),Map()).getJSON("result"),"");
							// 			resp = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info "resp1=========" + resp;
							address_details.put("CA_Consumer_ID",ifnull(app.getJSON("Consumer_ID"),""));
							address_details.put("CA_BP_Number",ifnull(app.getJSON("BP_Name"),""));
							address_details.put("CA_LPG_Service_Provider",ifnull(app.getJSON("Service_Provider"),""));
							address_details.put("CA_Customer_Name",ifnull(resp.getJSON("customer_name"),""));
							address_details.put("CA_Customer_Address",ifnull(resp.getJSON("customer_address"),""));
							address_details.put("CA_Mobile",ifnull(resp.getJSON("mobile"),""));
							if(ifnull(resp.getJSON("mobile"),"") == "-")
							{
								address_details.put("CA_Mobile","");
							}
							address_details.put("CA_PNG_Email",ifnull(resp.getJSON("email"),""));
							address_details.put("CA_Bill_No",ifnull(resp.getJSON("bill_no"),""));
							address_details.put("CA_PNG_Bill_Amount",ifnull(resp.getJSON("bill_amount"),0));
							address_details.put("CA_Due_Date",resp.get("due_date").toDate());
						}
					}
					else if(api_logger.equalsIgnoreCase("Passport"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 						info "resp=======" + resp;
							response_body = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info "passport=====>" + response_body;
							address_details.put("CA_Passport_No_allocated_for_given_File_Num_DOB",response_body.get("passportNumber").get("passportNumberFromSource").toString());
							address_details.put("CA_The_given_passport_No_matches_the_num",response_body.get("passportNumber").get("passportNumberMatch").toString());
							address_details.put("CA_Date_of_application_as_per_source",response_body.get("applicationDate").toString());
							address_details.put("CA_Name_match_score",response_body.get("name").get("nameScore").toString());
							address_details.put("CA_Surname_as_per_Source",response_body.get("name").get("surnameFromPassport").toString());
							address_details.put("CA_Application_type_Normal_or_Tatkaal",response_body.get("typeOfApplication").toString());
							address_details.put("CA_DOD_or_DOC_Delivery_of_passport",response_body.get("dateOfIssue").get("dispatchedOnFromSource").toString());
							address_details.put("CA_Whether_given_name_matches_with_name",response_body.get("name").get("nameMatch").toString());
							address_details.put("CA_Given_Name_First_and_Middle_as_per_source",response_body.get("name").get("nameFromPassport").toString());
							address_details.put("CA_Whether_DOI_is_within_2_days_of_DOD","");
							if(response_body.containsKey("dateOfIssue"))
							{
								address_details.put("CA_Object_containing_the_dispatch_date","true");
							}
							else
							{
								address_details.put("CA_Object_containing_the_dispatch_date","false");
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("Driving"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"");
							if(resp != "")
							{
								resp = resp.toMap();
								// 																info "resp=======" + resp;
								// 							response_body = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
								// 									info "driving=====>" + response_body;
								response_body = resp.get("response").get("response_body").get("result");
								info "driving=====>" + response_body;
								address_details.put("CA_Driving_License_with_Address",response_body.get("address").get(0).get("completeAddress"));
								address_details.put("CA_Name_of_Relative_in_DL",response_body.get("father/husband"));
								address_details.put("CA_Date_of_Birth_of_the_owner",response_body.get("dob"));
								address_details.put("CA_Validity_of_license_as_per_DL_Tran_or_Non_tran",response_body.get("validity").get("nonTransport"));
								address_details.put("CA_Validity_of_the_license_for_transport",response_body.get("validity").get("transport"));
								cov = "";
								for each  c in response_body.get("covDetails")
								{
									cov = cov + c.get("cov") + ",";
								}
								address_details.put("CA_Category_of_vehicle",cov);
								address_details.put("CA_Registered_addresses_as_per_Driving_License",response_body.get("address").get(0).get("completeAddress"));
								address_details.put("CA_DOI_of_the_Driving_License",response_body.get("issueDate"));
								address_details.put("CA_Owner_Name_as_per_Driving_License",response_body.get("name"));
								address_details.put("CA_Blood_Group_of_the_owner",response_body.get("bloodGroup"));
								address_details.put("CA_Driving_License_Number_of_the_owner",response_body.get("dlNumber"));
								address_details.put("CA_Validity_of_the_license_for_non_transport",response_body.get("validity").get("nonTransport"));
								address_details.put("CA_Category_of_DL_is_author_to_along_with_EF_date",response_body.get("covDetails").get(0).get("issueDate"));
								address_details.put("CA_DOI_of_the_license_or_DL_issue_date",response_body.get("issueDate"));
								address_details.put("CA_Address_Line_1",response_body.get("address").get(0).get("addressLine1"));
								address_details.put("CA_State",response_body.get("address").get(0).get("state"));
								address_details.put("CA_District",response_body.get("address").get(0).get("district"));
								address_details.put("CA_Complete_Address",response_body.get("address").get(0).get("completeAddress"));
								address_details.put("CA_Address_Type_Present_Permanent_NA",response_body.get("address").get(0).get("type"));
								address_details.put("CA_Pin_Code",response_body.get("address").get(0).get("pin").toString());
								address_details.put("CA_Country",response_body.get("address").get(0).get("country"));
								// 							address_details.put("CA_Status_of_the_DL_No_as_per_Gov_Records",response_body.get("address").get(0).get("type"));
								address_details.put("CA_Driving_License_valid_from_date",response_body.get("statusDetails").get("from"));
								address_details.put("CA_Remarks_for_the_Status",response_body.get("statusDetails").get("remarks"));
								address_details.put("CA_Details_of_the_Driving_License_Status",response_body.get("status"));
								address_details.put("CA_Driving_License_valid_to_date",response_body.get("statusDetails").get("to"));
								if(response_body.containKey("endorsementAndHazardousDetails"))
								{
									address_details.put("CA_Initial_Issuing_RTO_for_given_DL",response_body.get("endorsementAndHazardousDetails").get("initialIssuingOffice"));
									address_details.put("CA_DOV_to_drive_hazardous_vehicle",response_body.get("endorsementAndHazardousDetails").get("hazardousValidTill"));
									address_details.put("CA_Details_of_Endors_and_Hazards_Validity",response_body.get("endorsementAndHazardousDetails").get("hazardousValidTill"));
									address_details.put("CA_Detailed_Reason_of_endorsement",response_body.get("endorsementAndHazardousDetails").get("endorsementReason"));
									address_details.put("CA_DOV_to_drive_vehicle_in_hill_roads",response_body.get("endorsementAndHazardousDetails").get("hillValidTill"));
								}
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("Voter ID"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 						info "resp=======" + resp;
							response_body = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info "voter=====>" + response_body;
							address_details.put("CA_Name_of_relative",response_body.get("rln_name"));
							address_details.put("CA_Relationship_type",response_body.get("rln_type"));
							address_details.put("CA_Name_of_the_card_holder",response_body.get("name"));
							address_details.put("CA_Name_of_the_card_holder_name_v1",response_body.get("name_v1"));
							address_details.put("CA_Name_of_the_card_holder_namev2",response_body.get("name_v2"));
							address_details.put("CA_Name_of_the_card_holder_name3",response_body.get("name_v3"));
							address_details.put("CA_Gender_of_the_card_holder",response_body.get("gender"));
							address_details.put("CA_Assembly_Const_appl_num_of_card_holder",response_body.get("ac_name"));
							address_details.put("CA_District_of_the_Electoral_Office",response_body.get("district"));
							address_details.put("CA_State_of_the_registered_Electoral_Office",response_body.get("state"));
							address_details.put("CA_EPIC_Voter_ID_number_to_be_authenticated",response_body.get("epic_no"));
							address_details.put("CA_Name_of_the_part_locat_const_appl_to_card_rd",response_body.get("part_name"));
							address_details.put("CA_Name_of_the_part_in_the_const_app_to_Card_hd",response_body.get("part_name"));
							address_details.put("CA_Name_of_Relative_in_vernacular_language",response_body.get("rln_name_v1"));
							address_details.put("CA_Name_of_Relative_in_vernacular_language2",response_body.get("rln_name_v2"));
							address_details.put("CA_Name_of_Relative_in_vernacular_language3",response_body.get("rln_name_v3"));
							//address_details.put("CA_Address_pin_code_of_card_holder", response_body.get(""));
							address_details.put("CA_Section_of_the_const_part_appl_to_the_card_hd",response_body.get("section_no"));
							address_details.put("CA_State_Code",response_body.get("st_code"));
							address_details.put("CA_Parliamentary_Const_appl_to_card_holder",response_body.get("pc_name"));
							address_details.put("CA_DOB_of_Voter_Card_holder_as_per_EPIC_records",response_body.get("dob"));
							address_details.put("CA_Assembly_Const_appl_to_card_holder",response_body.get("ac_name"));
							//address_details.put("CA_Polling_Booth_Address_appl_for_the_card_rd", response_body.get(""));
							address_details.put("CA_Last_date_of_upd_to_rds_again_given_gov_rds",response_body.get("last_update"));
							address_details.put("CA_Unique_ID_of_the_card_holder",response_body.get("id"));
							address_details.put("CA_House_num_of_the_residen_of_the_card_holder",response_body.get("house_no"));
							address_details.put("CA_Lat_Lg_for_polling_booth_appl_to_the_card_hld",response_body.get("ps_lat_long"));
						}
					}
					info address_details;
				}
			}
			else
			{
				address_details.put("Communication_Address_Proof_type",null);
				address_details.put("Communication_Address_Ownership_Type",ifnull(app.getJSON("Is_Communication_address_is_Rented_or_Owned"),""));
			}
		}
		//permanent
		per_flag = false;
		if(ifnull(app.getJSON("Is_Permanent_address_is_Rented_or_Owned"),"").toString().len() > 0)
		{
			if(ifnull(app.getJSON("Is_Permanent_address_is_Rented_or_Owned"),"").equalsIgnoreCase("Owned"))
			{
				per_proof = ifnull(app.getJSON("Permanent_Enter_type_of_ownership_to_be_uploaded"),"");
				if(!app.get("Permanent_address_same_as_Communication_address") && !app.get("Permanent_address_same_as_KYC_address"))
				{
					per_flag = true;
				}
			}
			else
			{
				per_proof = ifnull(app.getJSON("PA_Enter_type_of_Rental_Proof_to_Upload"),"");
				if(!app.get("Permanent_address_same_as_Communication_address"))
				{
					per_flag = true;
				}
			}
			if(per_proof != null && per_proof != "" && per_flag)
			{
				api_logger = "";
				if(per_proof.equalsIgnoreCase("Electricity Bill"))
				{
					api_logger = "ELECTRICITY";
				}
				else if(per_proof.equalsIgnoreCase("Property Tax Receipt") || per_proof.equalsIgnoreCase("Property or Municipal Tax receipt"))
				{
					api_logger = "Property";
				}
				else if(per_proof.equalsIgnoreCase("Telephone bill"))
				{
					api_logger = "TELEPHONE";
				}
				else if(per_proof.equalsIgnoreCase("Post-paid mobile phone bill"))
				{
					api_logger = "Postpaid mobile Phone Bill";
				}
				else if(per_proof.equalsIgnoreCase("Piped gas bill"))
				{
					api_logger = "PNG";
				}
				else if(per_proof.equalsIgnoreCase("Gas cylinder bill"))
				{
					api_logger = "LPG";
				}
				else if(per_proof.equalsIgnoreCase("Voter Id"))
				{
					api_logger = "Voter Id";
				}
				else if(per_proof.equalsIgnoreCase("Valid passport"))
				{
					api_logger = "Passport";
				}
				else if(per_proof.equalsIgnoreCase("Driving License"))
				{
					api_logger = "Driving";
				}
				if(api_logger != "")
				{
					details_available = true;
					address_details.put("Permanent_Address_Proof_type",per_proof);
					address_details.put("Permanent_Address_Ownership_Type",ifnull(app.getJSON("Is_Permanent_address_is_Rented_or_Owned"),""));
					query = "select Response from Logger where (((((Name like '%" + api_logger.replaceAll("[/'\"]","") + "%' and API_Call_Status='Success') and Loan_Application_ID='" + loan_id.replaceAll("[/'\"]","") + "') and Address_Type='Permanent') and Applicant_Name='" + name.replaceAll("[/'\"]","") + "') and Type_of_Applicant='" + app_type.replaceAll("[/'\"]","") + "')  order by Created_Time desc limit 0,1";
					queryMap = Map();
					queryMap.put("select_query",query);
					// info query;
					resp = invokeurl
					[
						url :"https://www.zohoapis.in/crm/v8/coql"
						type :POST
						parameters:queryMap.toString()
						connection:"zohocrmall"
					];
					info resp;
					if(api_logger.equalsIgnoreCase("Electricity"))
					{
						//if(resp.get("data").size() > 0)
						if(resp.size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							address_details.put("PA_Customer_ID_no",ifnull(app.getJSON("Electricity_CustomerID_No"),""));
							// 						address_details.put("PA_Customer_ID_no",ifnull(resp.getJSON("consumer_number"),""));
							address_details.put("PA_Service_Provider_Name",ifnull(app.getJSON("Electricity_Service_Provider"),""));
							address_details.put("PA_Email_Address",ifnull(resp.getJSON("email_address"),""));
							address_details.put("PA_Consumer_Name",ifnull(resp.getJSON("consumer_name"),""));
							address_details.put("PA_Mobile_number",ifnull(resp.getJSON("mobile_number"),""));
							address_details.put("PA_Address",ifnull(resp.getJSON("address"),""));
							address_details.put("PA_Total_Amount",ifnull(resp.getJSON("total_amount"),""));
							address_details.put("PA_Amount_Payable",ifnull(resp.getJSON("amount_payable"),"0").replaceAll("Rs. ","").replaceAll(",",""));
							address_details.put("PA_Bill_Amount",ifnull(resp.getJSON("bill_amount"),"0").replaceAll("Rs. ","").replaceAll(",",""));
							//CF Fixes
							// 							if(ifnull(resp.getJSON("bill_date"),"").toString().len() > 0)
							// 							{
							// 								address_details.put("PA_Bill_Due_Date",ifnull(resp.getJSON("bill_date"),""));
							// 							}
							if(ifnull(resp.getJSON("bill_due_date"),"").toString().len() > 0)
							{
								due_date = ifnull(resp.getJSON("bill_due_date"),"");
								if(due_date.contains("/"))
								{
									delimiter = "/";
								}
								else
								{
									delimiter = "-";
								}
								split_date = due_date.toString().toList(delimiter);
								address_details.put("PA_Bill_Due_Date",split_date.get(2) + '-' + split_date.get(1) + '-' + split_date.get(0));
							}
							//CF Fixes
						}
					}
					else if(api_logger.equalsIgnoreCase("Property"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(resp.getJSON("response_body"),Map()).getJSON("result"),Map());
							info resp;
							address_details.put("PA_Property_Number",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("propertyId"),""));
							address_details.put("PA_Property_Bill_state",ifnull(app.getJSON("Property_Bill_State"),""));
							address_details.put("PA_Property_Bill_City",ifnull(app.getJSON("Property_Bill_City"),""));
							address_details.put("PA_Property_Address",ifnull(ifnull(resp.getJSON("propertyDetails"),Map()).getJSON("propertyAddress"),""));
							address_details.put("PA_Name_of_the_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("ownerName"),""));
							address_details.put("PA_Pan_No_of_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("panNo"),""));
							address_details.put("PA_Mobile_No_of_the_Owner",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("mobileNo"),""));
							address_details.put("PA_Email",ifnull(ifnull(ifnull(resp.getJSON("ownerDetails"),List()).get(0),Map()).getJSON("email"),""));
							address_details.put("PA_Billing_Name_of_property",ifnull(resp.getJSON("BillingName"),""));
							address_details.put("PA_Billing_Address_of_property",ifnull(resp.getJSON("BillingAddress"),""));
							address_details.put("PA_Total_Tax",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalTax"),""));
							address_details.put("PA_Total_Property_Tax_Due",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalTaxDue"),0));
							address_details.put("PA_Total_Amount_Paid_Rs",ifnull(ifnull(ifnull(resp.getJSON("taxCalculations"),List()).get(0),Map()).getJSON("totalamountPaidRs"),0));
						}
					}
					else if(api_logger.equalsIgnoreCase("TELEPHONE"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							address_details.put("PA_LandLine_No",ifnull(resp.getJSON("telephone_no"),"").toList("-").get(1));
							address_details.put("PA_Landline_Address",ifnull(resp.getJSON("address"),""));
							address_details.put("PA_Landline_Std_Code",ifnull(resp.getJSON("telephone_no"),"").toList("-").get(0));
							address_details.put("PA_Landline_User_Name",ifnull(resp.getJSON("name"),""));
						}
					}
					else if(api_logger.equalsIgnoreCase("Postpaid mobile Phone Bill"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							resp = ifnull(ifnull(ifnull(ifnull(ifnull(ifnull(resp.getJSON("data"),Map()).getJSON("execution_path"),List()).get(0),Map()).getJSON("response"),Map()).getJSON("response_body"),Map()).getJSON("result"),"");
							info resp;
							info resp.get("connectionStatus");
							address_details.put("PA_Postpaid_Mobile_No",ifnull(ifnull(resp.getJSON("msisdn"),Map()).getJSON("msisdn"),""));
							address_details.put("PA_Subscriber_status",ifnull(resp.getJSON("subscriberStatus"),""));
							address_details.put("PA_Network_Name",ifnull(ifnull(resp.getJSON("currentServiceProvider"),Map()).getJSON("networkName"),""));
							address_details.put("PA_Country_Name",ifnull(ifnull(resp.getJSON("currentServiceProvider"),Map()).getJSON("countryName"),""));
							address_details.put("PA_Connection_Type",ifnull(resp.getJSON("connectionType"),""));
							address_details.put("PA_Is_Ported",ifnull(resp.getJSON("isPorted"),false).toString());
						}
					}
					else if(api_logger.equalsIgnoreCase("LPG"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							// 			resp = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info resp;
							resp = ifnull(ifnull(resp.getJSON("execute"),Map()).getJSON("result"),Map());
							address_details.put("PA_LPG_ID_no",ifnull(resp.getJSON("consumer_no"),""));
							address_details.put("PA_Consumername",ifnull(resp.getJSON("consumer_name"),""));
							address_details.put("PA_Consumer_Contact",ifnull(resp.getJSON("consumer_contact"),""));
							address_details.put("PA_Consumer_Address",ifnull(resp.getJSON("consumer_address"),""));
							if(ifnull(resp.getJSON("last_booking_date"),"").toString().len() > 0)
							{
								address_details.put("PA_Last_Booking_Date",ifnull(resp.getJSON("last_booking_date"),"").toDate());
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("PNG"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 		info resp;
							if(resp.getJSON("execute") != null)
							{
								data = "execute";
							}
							else if(resp.getJSON("data") != null)
							{
								data = "data";
							}
							resp = ifnull(ifnull(resp.getJSON(data),Map()).getJSON("result"),Map());
							// 			resp = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info resp;
							address_details.put("PA_Consumer_ID",ifnull(resp.getJSON("consumer_id"),""));
							address_details.put("PA_BP_Number",ifnull(app.getJSON("BP_Name"),""));
							address_details.put("PA_PNG_Service_Provider",ifnull(app.getJSON("Service_Provider"),""));
							address_details.put("PA_Customer_Name",ifnull(resp.getJSON("customer_name"),""));
							address_details.put("PA_Customer_Address",ifnull(resp.getJSON("customer_address"),""));
							address_details.put("PA_Mobile",ifnull(resp.getJSON("mobile"),""));
							if(ifnull(resp.getJSON("mobile"),"") == "-")
							{
								address_details.put("PA_Mobile","");
							}
							address_details.put("PA_PNG_Email",ifnull(resp.getJSON("email"),""));
							address_details.put("PA_Bill_No",ifnull(resp.getJSON("bill_no"),""));
							address_details.put("PA_PNG_Bill_Amount",ifnull(resp.getJSON("bill_amount"),""));
							if(ifnull(resp.getJSON("due_date"),"").toString().len() > 0)
							{
								address_details.put("PA_Due_Date",resp.getJSON("due_date").toDate());
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("Passport"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 						info "resp=======" + resp;
							response_body = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info "passport=====>" + response_body;
							address_details.put("PA_Passport_No_allocated_for_File_Num_and_DOB",response_body.get("passportNumber").get("passportNumberFromSource").toString());
							address_details.put("PA_The_given_passport_No_matches_the_num",response_body.get("passportNumber").get("passportNumberMatch").toString());
							address_details.put("PA_Date_of_application_as_per_source",response_body.get("applicationDate").toString());
							address_details.put("PA_Name_match_score",response_body.get("name").get("nameScore").toString());
							address_details.put("PA_Surname_as_per_Source",response_body.get("name").get("surnameFromPassport").toString());
							address_details.put("PA_Application_type_Normal_or_Tatkaal",response_body.get("typeOfApplication").toString());
							address_details.put("PA_DOD_or_DOC_Delivery_of_passport",response_body.get("dateOfIssue").get("dispatchedOnFromSource").toString());
							address_details.put("PA_Whether_given_name_matches_with_name",response_body.get("name").get("nameMatch").toString());
							address_details.put("PA_Given_Name_First_and_Middle_as_per_source",response_body.get("name").get("nameFromPassport").toString());
							address_details.put("PA_Whether_DOI_is_within_2_days_of_DODEdit","");
							if(response_body.containsKey("dateOfIssue"))
							{
								address_details.put("PA_Object_containing_the_dispatch_date","true");
							}
							else
							{
								address_details.put("PA_Object_containing_the_dispatch_date","false");
							}
						}
					}
					else if(api_logger.equalsIgnoreCase("Voter ID"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 						info "resp=======" + resp;
							response_body = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							info "voter=====>" + response_body;
							address_details.put("PA_Name_of_Relative",response_body.get("rln_name"));
							address_details.put("PA_Relationship_type",response_body.get("rln_type"));
							address_details.put("PA_Name_of_the_card_holder",response_body.get("name"));
							address_details.put("PA_Name_of_the_card_holder_NameV1",response_body.get("name_v1"));
							address_details.put("PA_Name_of_the_card_holder_NameV2",response_body.get("name_v2"));
							address_details.put("PA_Name_of_the_card_holder_NameV3",response_body.get("name_v3"));
							address_details.put("PA_Gender_of_the_card_holder",response_body.get("gender"));
							address_details.put("PA_Assembly_Const_appl_num_of_card_holder",response_body.get("ac_name"));
							address_details.put("PA_District_of_the_Electoral_Office",response_body.get("district"));
							address_details.put("PA_State_of_the_registered_Electoral_Office",response_body.get("state"));
							address_details.put("PA_EPIC_Voter_ID_Num_to_be_authenticated",response_body.get("epic_no"));
							address_details.put("PA_Name_of_the_part_in_the_const_app_to_Card_hd",response_body.get("part_name"));
							address_details.put("PA_Name_of_the_part_in_the_const_app_to_Card_hd",response_body.get("part_name"));
							address_details.put("PA_Name_of_Relative_in_vernacular_language_1",response_body.get("rln_name_v1"));
							address_details.put("PA_Name_of_Relative_in_vernacular_language2",response_body.get("rln_name_v2"));
							address_details.put("PA_Name_of_Relative_in_vernacular_language3",response_body.get("rln_name_v3"));
							//address_details.put("CA_Address_pin_code_of_card_holder", response_body.get(""));
							address_details.put("PA_Section_of_the_const_part_appl_to_the_card_ho",response_body.get("section_no"));
							address_details.put("PA_State_Code",response_body.get("st_code"));
							address_details.put("PA_Parliamentary_Const_appl_to_card_holder",response_body.get("pc_name"));
							// 						address_details.put("CA_DOB_of_Voter_Card_holder_as_per_EPIC_records",response_body.get("dob"));
							address_details.put("PA_Assembly_Const_appl_to_card_holder",response_body.get("ac_name"));
							//address_details.put("CA_Polling_Booth_Address_appl_for_the_card_rd", response_body.get(""));
							// 						address_details.put("CA_Last_date_of_upd_to_rds_again_given_gov_rds",response_body.get("last_update"));
							address_details.put("PA_Unique_ID_of_the_card_holder",response_body.get("id"));
							address_details.put("PA_House_num_of_the_residen_of_the_card_holder",response_body.get("house_no"));
							address_details.put("PA_Lat_Long_for_the_polling_booth_appl_to_the_ca",response_body.get("ps_lat_long"));
						}
					}
					else if(api_logger.equalsIgnoreCase("Driving"))
					{
						if(resp.get("data").size() > 0)
						{
							resp = ifnull(ifnull(ifnull(resp.getJSON("data"),List()).get(0),Map()).getJSON("Response"),"").toMap();
							// 																info "resp=======" + resp;
							// 							response_body = resp.get("data").get("execution_path").get(0).get("response").get("response_body").get("result");
							// 									info "driving=====>" + response_body;
							response_body = resp.get("response").get("response_body").get("result");
							info "driving=====>" + response_body;
							// 							address_details.put("CA_Driving_License_with_Address",response_body.get("address").get(0).get("completeAddress"));
							address_details.put("PA_Name_of_Relative",response_body.get("father/husband"));
							address_details.put("PA_Date_of_Birth_of_the_owner",response_body.get("dob"));
							address_details.put("PA_Validity_of_license_as_per_DL_Tran_or_Non_tran",response_body.get("validity").get("nonTransport"));
							address_details.put("PA_Validity_of_the_license_for_transport",response_body.get("validity").get("transport"));
							cov = "";
							for each  c in response_body.get("covDetails")
							{
								cov = cov + c.get("cov") + ",";
							}
							address_details.put("PA_Category_of_vehicle",cov);
							address_details.put("PA_Registered_addresses_as_per_Driving_License",response_body.get("address").get(0).get("completeAddress"));
							address_details.put("PA_DOI_of_the_Driving_License",response_body.get("issueDate"));
							address_details.put("PA_Owner_Name_as_per_Driving_License",response_body.get("name"));
							address_details.put("PA_Blood_Group_of_the_owner",response_body.get("bloodGroup"));
							address_details.put("PA_Driving_License_Number_of_the_owner",response_body.get("dlNumber"));
							address_details.put("PA_Validity_of_the_license_for_non_transport",response_body.get("validity").get("nonTransport"));
							address_details.put("PA_Category_of_DL_is_author_to_along_with_EF_date",response_body.get("covDetails").get(0).get("issueDate"));
							address_details.put("PA_DOI_of_the_license_or_DL_issue_date",response_body.get("issueDate"));
							address_details.put("PA_Address_Line_1",response_body.get("address").get(0).get("addressLine1"));
							address_details.put("PA_State",response_body.get("address").get(0).get("state"));
							address_details.put("PA_District",response_body.get("address").get(0).get("district"));
							address_details.put("PA_Complete_Address",response_body.get("address").get(0).get("completeAddress"));
							address_details.put("PA_Address_Type_Present_Permanent_NA",response_body.get("address").get(0).get("type"));
							address_details.put("PA_Pin_Code",response_body.get("address").get(0).get("pin").toString());
							address_details.put("PA_Country",response_body.get("address").get(0).get("country"));
							// 							address_details.put("CA_Status_of_the_DL_No_as_per_Gov_Records",response_body.get("address").get(0).get("type"));
							address_details.put("PA_Driving_License_valid_from_date",response_body.get("statusDetails").get("from"));
							address_details.put("PA_Remarks_for_the_Status",response_body.get("statusDetails").get("remarks"));
							address_details.put("PA_Details_of_the_Driving_License_Status",response_body.get("status"));
							address_details.put("PA_Driving_License_valid_to_date",response_body.get("statusDetails").get("to"));
							if(response_body.containKey("endorsementAndHazardousDetails"))
							{
								address_details.put("PA_Initial_Issuing_RTO_for_given_DL",response_body.get("endorsementAndHazardousDetails").get("initialIssuingOffice"));
								address_details.put("PA_DOV_to_drive_hazardous_vehicle",response_body.get("endorsementAndHazardousDetails").get("hazardousValidTill"));
								address_details.put("PA_Details_of_Endors_and_Hazards_Validity",response_body.get("endorsementAndHazardousDetails").get("hazardousValidTill"));
								address_details.put("PA_Detailed_Reason_of_endorsement",response_body.get("endorsementAndHazardousDetails").get("endorsementReason"));
								address_details.put("PA_DOV_to_drive_vehicle_in_hill_roads",response_body.get("endorsementAndHazardousDetails").get("hillValidTill"));
							}
						}
					}
					info address_details;
				}
				else
				{
					address_details.put("Permanent_Address_Proof_type",null);
					address_details.put("Permanent_Address_Ownership_Type",ifnull(app.getJSON("Is_Permanent_address_is_Rented_or_Owned"),""));
				}
			}
		}
		text = text + "test ---> " + address_details;
		info address_details;
		if(details_available)
		{
			info "update";
			if(state_of_record.equalsIgnoreCase("update"))
			{
				info zoho.crm.updateRecord("Address_Details",update_rec_id,address_details);
			}
			else
			{
				info zoho.crm.createRecord("Address_Details",address_details,{"trigger":{"workflow"}});
			}
		}
	}
}
catch (e)
{
	dmp = Map();
	dmp.put("From","Deluge Function");
	dmp.put("Function Name","Address Details");
	dmp.put("Name","Address_Details");
	emp = Map();
	emp.put("details",dmp);
	emp.put("error_message",e.toString());
	emp.put("action_performed","Address_Details > record creating > record updating.");
	info emp;
	info standalone.Client_Script_Assistance_Error_message(emp,"Error_Message");
}
}
